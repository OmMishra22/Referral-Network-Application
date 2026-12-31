package com.referralnetwork.network;

import java.security.Principal;
import java.util.UUID;
import org.springframework.context.annotation.Profile;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.transaction.annotation.*;
import org.springframework.web.bind.annotation.*;
import static com.referralnetwork.network.Referrals.require;
import static org.springframework.http.HttpStatus.*;

@Profile("members")
@RestController
class Invitations {
    private final JdbcTemplate db;
    private final Connections edges;

    Invitations(JdbcTemplate db,Connections edges) {
        this.db=db;
        this.edges=edges;
    }

    record Input(String action,Long company,String title,String token,Long id) {
        @Override public String toString(){return "[redacted]";}
    }

    @PostMapping("/api/invitations")
    @Transactional(isolation=Isolation.READ_COMMITTED)
    Object change(Principal actor,@RequestBody Input input) {
        String me=actor.getName();
        long now=System.currentTimeMillis();
        switch(String.valueOf(input.action)) {
            case "create" -> {
                require(input.title!=null && !input.title.isBlank() && input.title.length()<=100 &&
                    !db.queryForList("SELECT id FROM company WHERE id=?",input.company).isEmpty(),BAD_REQUEST);
                db.queryForList("SELECT username FROM sample_profile WHERE username=? FOR UPDATE",me);
                require(db.queryForObject("SELECT COUNT(*) FROM referrer_invite WHERE owner_name=? AND expires_ms>?",
                    Integer.class,me,now)<50,CONFLICT);
                String token=UUID.randomUUID().toString();
                db.update("""
                    INSERT INTO referrer_invite(owner_name,company_id,title,token_hash,expires_ms)
                    VALUES (?,?,?,UNHEX(SHA2(?,256)),?)
                    """,me,input.company,input.title.strip(),token,now+604800000L);
                return token;
            }
            case "cancel" -> require(db.update("DELETE FROM referrer_invite WHERE owner_name=? AND id=?",me,input.id)==1,CONFLICT);
            case "preview" -> {
                require(input.token!=null && input.token.matches("[a-f0-9-]{36}"),BAD_REQUEST);
                var rows=db.queryForList("""
                    SELECT p.display_name AS name,c.name AS company,i.title AS role
                    FROM referrer_invite i JOIN company c ON c.id=i.company_id
                    JOIN sample_profile p ON p.username=i.owner_name
                    WHERE i.token_hash=UNHEX(SHA2(?,256)) AND i.expires_ms>? AND i.owner_name<>?
                      AND i.claimant IS NULL
                    """,input.token,now,me);
                require(rows.size()==1,CONFLICT);
                return rows.getFirst();
            }
            case "claim" -> {
                require(input.token!=null && input.token.matches("[a-f0-9-]{36}"),BAD_REQUEST);
                var owners=db.queryForList("""
                    SELECT owner_name FROM referrer_invite WHERE token_hash=UNHEX(SHA2(?,256))
                    AND expires_ms>? AND owner_name<>? FOR UPDATE
                    """,String.class,input.token,now,me);
                require(!owners.isEmpty(),CONFLICT);
                String owner=owners.getFirst();
                var pair=Connections.Pair.of(me,owner);
                var existing=db.queryForList("""
                    SELECT accepted OR sender=? FROM member_connection WHERE member_a=? AND member_b=?
                    AND (accepted OR expires_ms>?) FOR UPDATE
                    """,Boolean.class,me,pair.a(),pair.b(),now);
                if (existing.isEmpty()) edges.change(actor,new Connections.Change(owner,"invite",null));
                else require(existing.getFirst(),CONFLICT);
                db.update("UPDATE referrer_invite SET claimant=?,token_hash=NULL WHERE token_hash=UNHEX(SHA2(?,256))",me,input.token);
            }
            default -> require(false,BAD_REQUEST);
        }
        return "";
    }
}
