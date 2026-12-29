package com.referralnetwork.network;

import java.security.Principal;
import java.time.Duration;
import java.util.List;
import com.referralnetwork.activity.Completions;
import com.referralnetwork.identity.Notices;
import com.referralnetwork.identity.Notices.Kind;
import org.springframework.context.annotation.Profile;
import org.springframework.http.HttpStatus;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.transaction.annotation.Isolation;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

@Profile("members")
@RestController
class Connections {
    private final JdbcTemplate db;
    private final Completions completions;
    private final Notices notices;

    Connections(JdbcTemplate db, Completions completions, Notices notices) {
        this.notices=notices;
        this.db = db;
        this.completions = completions;
    }

    record Contact(String peer, String name, String headline, Long company, String status) {}
    record Change(String peer, String action) {}
    record Pair(String a, String b) {
        static Pair of(String user, String peer) {
            if (peer == null || !peer.matches("[a-z][a-z0-9_-]{2,49}") || user.equals(peer)
                    || peer.equals("professional"))
                throw new ResponseStatusException(HttpStatus.BAD_REQUEST);
            return user.compareTo(peer) < 0 ? new Pair(user,peer) : new Pair(peer,user);
        }
    }

    record Suggestion(String peer,String name) {}

    @GetMapping("/api/connections")
    List<Suggestion> discover(Principal actor,@RequestParam(defaultValue="") String prefix,
                              @RequestParam(defaultValue="") String after) {
        if (!prefix.matches("[a-z0-9_-]{0,50}") || !after.matches("[a-z0-9_-]{0,50}"))
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST);
        return db.query("""
            SELECT p.username,p.display_name FROM sample_profile p
            WHERE p.username>? AND p.username LIKE ? ESCAPE '!'
              AND p.username NOT IN (?, 'hr','professional')
              AND NOT EXISTS (SELECT 1 FROM member_connection c
                 WHERE c.member_a=LEAST(?,p.username) AND c.member_b=GREATEST(?,p.username)
                 AND (c.accepted OR c.expires_ms>?))
            ORDER BY p.username LIMIT 12
            """,(rs,i)->new Suggestion(rs.getString(1),rs.getString(2)),after,
            prefix.replace("_","!_")+"%",actor.getName(),actor.getName(),actor.getName(),System.currentTimeMillis());
    }

    // A canonical key prevents two simultaneous invites from implying acceptance.
    @PostMapping("/api/connections")
    @Transactional(isolation=Isolation.READ_COMMITTED)
    void change(Principal actor, @RequestBody Change input) {
        String me = actor.getName();
        Pair pair = Pair.of(me,input.peer);
        long now = System.currentTimeMillis();
        if ("invite".equals(input.action)) {
            if (db.queryForList("SELECT username FROM sample_profile WHERE username=? FOR UPDATE",
                    String.class,input.peer).stream().noneMatch(input.peer::equals))
                throw new ResponseStatusException(HttpStatus.BAD_REQUEST);
            db.update("DELETE FROM member_connection WHERE member_a=? AND member_b=? AND NOT accepted AND expires_ms<=?",
                    pair.a,pair.b,now);
            try {
                db.update("INSERT INTO member_connection(member_a,member_b,sender,expires_ms) VALUES (?,?,?,?)",
                        pair.a,pair.b,me,now+Duration.ofDays(7).toMillis());
            } catch (org.springframework.dao.DuplicateKeyException duplicate) {
                throw new ResponseStatusException(HttpStatus.CONFLICT);
            }
        } else if ("remove".equals(input.action)) {
            // Requests and proposals take a shared lock on this edge before using it.
            if (db.queryForList("""
                    SELECT member_a FROM member_connection WHERE member_a=? AND member_b=? AND accepted FOR UPDATE
                    """,pair.a,pair.b).isEmpty())
                throw new ResponseStatusException(HttpStatus.CONFLICT);
            if (!db.queryForList("""
                    SELECT 1 FROM referral_case
                    WHERE ((referrer=? AND (candidate=? OR COALESCE(second_referrer,recipient)=?))
                        OR (referrer=? AND (candidate=? OR COALESCE(second_referrer,recipient)=?))
                        OR (second_referrer=? AND recipient=?) OR (second_referrer=? AND recipient=?))
                    AND stage IN ('requested','accepted','handoff','invited','routing','proposed','delivered','shortlisted')
                    AND (deadline IS NULL OR deadline>?) LIMIT 1
                    """,me,input.peer,input.peer,input.peer,me,me,me,input.peer,input.peer,me,System.currentTimeMillis()).isEmpty())
                throw new ResponseStatusException(HttpStatus.UNPROCESSABLE_CONTENT);
            db.update("DELETE FROM member_connection WHERE member_a=? AND member_b=?",pair.a,pair.b);
            return;
        } else if ("cancel".equals(input.action)) {
            if (db.update("""
                    DELETE FROM member_connection WHERE member_a=? AND member_b=? AND sender=?
                    AND NOT accepted AND expires_ms>?
                    """,pair.a,pair.b,me,now)!=1)
                throw new ResponseStatusException(HttpStatus.CONFLICT);
            return;
        } else {
            String sql = switch (String.valueOf(input.action)) {
                case "accept" -> "UPDATE member_connection SET accepted=true";
                case "decline" -> "DELETE FROM member_connection";
                default -> throw new ResponseStatusException(HttpStatus.BAD_REQUEST);
            };
            if (db.update(sql+" WHERE member_a=? AND member_b=? AND sender<>? AND NOT accepted AND expires_ms>?",
                    pair.a,pair.b,me,now) != 1)
                throw new ResponseStatusException(HttpStatus.CONFLICT);
        }
        notices.add(input.peer,switch(input.action) {
            case "invite" -> Kind.CONNECTION;
            case "accept" -> Kind.CONNECTED;
            default -> Kind.DECLINED;
        },null);
        completions.record(actor, Completions.Task.CONNECTION);
    }

    void requireAccepted(String actor, String peer) {
        Pair pair = Pair.of(actor,peer);
        if (db.queryForList("""
                SELECT member_a FROM member_connection
                WHERE member_a=? AND member_b=? AND accepted FOR SHARE
                """,pair.a,pair.b).isEmpty())
            throw new ResponseStatusException(HttpStatus.FORBIDDEN);
    }

    List<Contact> contacts(String me, int offset) {
        return db.query("""
            SELECT p.username,p.display_name,p.headline,h.company_id,
              IF(c.accepted,'accepted',IF(c.sender=?,'sent','incoming')) AS state
            FROM member_connection c
            JOIN sample_profile p ON p.username=IF(c.member_a=?,c.member_b,c.member_a)
            LEFT JOIN demo_hr_membership h ON h.username=p.username
            WHERE (c.member_a=? OR c.member_b=?) AND (c.accepted OR c.expires_ms>?)
            ORDER BY c.accepted, c.expires_ms DESC,p.username LIMIT 50 OFFSET ?
            """,(rs,i) -> new Contact(rs.getString(1),rs.getString(2),rs.getString(3),
                rs.getObject(4,Long.class),rs.getString(5)),me,me,me,me,System.currentTimeMillis(),offset);
    }
}
