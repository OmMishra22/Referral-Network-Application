package com.referralnetwork.identity;

import java.security.Principal;
import java.util.Map;
import org.springframework.context.annotation.Profile;
import org.springframework.core.env.Environment;
import org.springframework.http.HttpStatus;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.transaction.annotation.Propagation;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

@Profile("members")
@RestController
@RequestMapping("/api/notifications")
public class Notices {
    public enum Kind {
        WELCOME("Welcome to Referral Network","Workspace"),
        HR_APPROVED("HR access approved. Sign out and sign in again.","Workspace"),
        HR_DECLINED("HR request declined. Review your company selection.","Profile"),
        CONNECTION("New connection request","Connections"),
        CONNECTED("Connection accepted","Connections"),
        DECLINED("Connection request declined","Connections"),
        REQUEST("New referral request","Inbox"),
        HANDOFF("Review a proposed second referrer","Inbox"),
        SECOND("A referral needs a second referrer","Inbox"),
        PROPOSAL("Review a proposed HR recipient","Inbox"),
        DEADLINE("A referral needs your attention within 24 hours. Check its deadline.","Inbox"),
        EXPIRED("Your referral expired before the next step was completed.","Inbox"),
        REMINDER("A candidate is waiting for your vouch","Inbox"),
        DELIVERY("A referral is ready for HR review","Inbox"),
        HIRED("A referral resulted in a hire","Inbox"),
        REJECTED("A referral was rejected","Inbox"),
        CLOSED("A referral was closed","Inbox"),
        INTERVIEW("Interview scheduled or updated. Check Upcoming in your inbox.","Inbox"),
        WITHDRAWN("A referral was withdrawn","Inbox"),
        UPDATE("Your referral has an update","Inbox"),
        VERIFY("Your test verification code","Workspace");

        final String title;
        final String destination;
        Kind(String title,String destination) { this.title=title; this.destination=destination; }
    }
    private final JdbcTemplate db;
    private final boolean mailpit;
    boolean enabled() { return mailpit; }

    public Notices(JdbcTemplate db,Environment env) {
        this.db=db;
        mailpit=env.matchesProfiles("mailpit & !hosted");
    }

    @Transactional(propagation=Propagation.MANDATORY)
    public void add(String recipient,Kind kind,Long caseId) {
        db.update("""
            INSERT INTO member_notice(username,kind,created_ms,case_id,email_status) VALUES (?,?,?,?,?)
            """,recipient,kind.name(),System.currentTimeMillis(),caseId,mailpit ? "PENDING" : "OFF");
    }

    @Transactional(propagation=Propagation.MANDATORY)
    public void revoke(long id) {
        db.update("DELETE FROM member_notice WHERE case_id=?",id);
    }

    @GetMapping
    Map<String,Object> list(Principal owner,@RequestParam(defaultValue="0") int page) {
        if (page<0 || page>100000) throw new ResponseStatusException(HttpStatus.BAD_REQUEST);
        var items=db.query("""
            SELECT id,kind,created_ms,seen,email_status,case_id FROM member_notice WHERE username=? AND kind<>'VERIFY'
            ORDER BY id DESC LIMIT 11 OFFSET ?
            """,(rs,i)->{
                var kind=Kind.valueOf(rs.getString(2));
                boolean hire=kind==Kind.HIRED;
                boolean candidate=hire && rs.getObject(6)!=null;
                return Map.of("id",rs.getLong(1),"kind",hire && !candidate?"REFERRAL_HIRED":kind.name(),
                    "title",candidate?"You're hired!":kind.title,"destination",kind.destination,
                    "at",rs.getLong(3),"seen",rs.getBoolean(4),"delivery",rs.getString(5));
            },owner.getName(),page*10);
        return Map.of("items",items.stream().limit(10).toList(),"more",items.size()>10,"unread",db.queryForObject("""
            SELECT COUNT(*) FROM member_notice WHERE username=? AND NOT seen AND kind<>'VERIFY'
            """,Integer.class,owner.getName()));
    }

    record Read(long id) {}

    @PostMapping("/read")
    void read(Principal owner,@RequestBody Read item) {
        if (item.id<=0) throw new ResponseStatusException(HttpStatus.BAD_REQUEST);
        db.update("UPDATE member_notice SET seen=true WHERE username=? AND id=?",owner.getName(),item.id);
    }
}
