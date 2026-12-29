package com.referralnetwork.identity;

import java.util.List;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Profile;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSenderImpl;
import org.springframework.scheduling.annotation.EnableScheduling;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;
import org.springframework.transaction.support.TransactionTemplate;

// Local capture only. Never use a real SMTP relay with unverified pilot addresses.
@Profile("members & mailpit & !hosted")
@Component
@EnableScheduling
class LocalMail {
    private final JdbcTemplate db;
    private final TransactionTemplate tx;
    private final JavaMailSenderImpl smtp=new JavaMailSenderImpl();

    LocalMail(JdbcTemplate db,TransactionTemplate tx,@Value("${MAILPIT_SMTP_PORT:1025}") int port) {
        this.db=db;
        this.tx=tx;
        smtp.setHost("127.0.0.1");
        smtp.setPort(port);
        for (String key:List.of("connectiontimeout","timeout","writetimeout"))
            smtp.getJavaMailProperties().setProperty("mail.smtp."+key,"2000");
    }

    @Scheduled(fixedDelay=2000)
    void drain() {
        for (int i=0;i<20;i++) {
            if (!Boolean.TRUE.equals(tx.execute(status -> deliverOne()))) break;
        }
    }

    record Pending(long id,String user,Notices.Kind kind,int attempts) {}

    private boolean deliverOne() {
        long now=System.currentTimeMillis();
        var pending=db.query("""
            SELECT id,username,kind,attempts FROM member_notice
            WHERE email_status='PENDING' AND next_attempt<=?
            ORDER BY next_attempt,id LIMIT 1 FOR UPDATE SKIP LOCKED
            """,(rs,i)->new Pending(rs.getLong(1),rs.getString(2),Notices.Kind.valueOf(rs.getString(3)),rs.getInt(4)),now);
        if (pending.isEmpty()) return false;
        Pending n=pending.getFirst();
        boolean verify=n.kind==Notices.Kind.VERIFY;
        var details=verify ? db.queryForList("""
            SELECT address,sample_code AS code FROM test_mailbox
            WHERE username=? AND sample_code IS NOT NULL AND expires_ms>? AND attempts<5
            """,n.user,now) : db.queryForList("SELECT email AS address FROM career_profile WHERE username=?",n.user);
        String address=details.isEmpty() ? "" : (String)details.getFirst().get("address");
        if (!address.matches("[A-Za-z0-9._+-]{1,64}@example[.]test")) {
            db.update("UPDATE member_notice SET email_status='SKIPPED' WHERE id=?",n.id);
            return true;
        }
        var message=new SimpleMailMessage();
        message.setFrom("referrals@example.test");
        message.setTo(address);
        message.setSubject("Referral Network · "+n.kind.title);
        message.setText(n.kind==Notices.Kind.WITHDRAWN ? n.kind.title : verify ? "Your test code is "+details.getFirst().get("code")+". It expires in 10 minutes."
            : n.kind.title+"\n\nSign in and open "+n.kind.destination+" for details.\nLocal test message.");
        try {
            smtp.send(message);
        } catch (org.springframework.mail.MailException e) {
            db.update("""
                UPDATE member_notice SET attempts=attempts+1,next_attempt=?,email_status=? WHERE id=?
                """,now+(5000L<<n.attempts),n.attempts>=5 ? "FAILED" : "PENDING",n.id);
            return false;
        }
        db.update("UPDATE member_notice SET email_status='SENT' WHERE id=?",n.id);
        return true;
    }
}
