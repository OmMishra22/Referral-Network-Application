package com.referralnetwork.identity;

import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.context.annotation.Profile;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

@Component
@Profile("members & judge & !hosted")
class JudgeAccounts implements ApplicationRunner {
    private final JdbcTemplate db;
    private final PasswordEncoder encoder;


    JudgeAccounts(JdbcTemplate db,PasswordEncoder encoder) {
        this.db=db;
        this.encoder=encoder;

    }

    @Override
    @Transactional
    public void run(ApplicationArguments args) {
        if (!"referral_judge".equals(db.queryForObject("SELECT DATABASE()",String.class)))
            throw new IllegalStateException("Use the isolated judge database.");
        if (db.queryForObject("SELECT COUNT(*) FROM member_account",Integer.class)>0) return;
        member("judge_candidate","Asha Patel","Java developer");
        member("judge_first","Ben Taylor","Platform engineer");
        member("judge_second","Noor Ali","Engineering manager");
        member("judge_hr","Maya Shah","Recruiter at Maple Studio");
        db.update("INSERT INTO demo_hr_membership VALUES ('judge_hr',1)");
        link("judge_candidate","judge_first");
        link("judge_first","judge_second");
        link("judge_first","judge_hr");
        link("judge_hr","judge_second");
        db.update("INSERT INTO job_role(company_id,title) VALUES (1,'Backend engineer')");
        seedDecisions();
    }

    private void seedDecisions() {
        var names = java.util.List.of("Riya Sen", "Eli Ross", "Isha Roy", "Nina Park", "Sam Li");
        long day = java.time.Duration.ofDays(1).toMillis();
        long now = System.currentTimeMillis();
        for (int i = 0; i < names.size(); i++) {
            String candidate = "judge_history_" + i;
            long delivery = now - (40L + i * 7) * day;
            boolean hired = i == 0;
            db.update("INSERT INTO sample_profile(username,display_name) VALUES (?,?)",candidate,names.get(i));
            db.update("""
                INSERT INTO referral_case(candidate,candidate_name,referrer,company_id,title,recipient,stage,
                    delivered_at,interview_ms,attended_ms,vouch)
                VALUES (?,?,'judge_first',1,'Software engineer','hr',?,?,?,?,?)
                """, candidate,names.get(i),hired ? "hired" : "rejected",delivery,
                i < 2 ? delivery + 3*day : null,i < 2 ? delivery + 3*day : null,
                "We maintained the fictional team's build system together.");
            long id = db.queryForObject("SELECT LAST_INSERT_ID()",Long.class);
            event(id,candidate,"request","requested",delivery-2*day);
            event(id,"judge_first","accept","accepted",delivery-day);
            event(id,"judge_first","propose","proposed",delivery-day/2);
            event(id,candidate,"approve","delivered",delivery);
            event(id,"hr","screen","screening",delivery+day);
            if (i < 3) event(id,"hr","shortlist","shortlisted",delivery+2*day);
            if (i < 2) {
                event(id,"hr","interview","interview",delivery+2*day+day/2);
                event(id,"hr","attended","interview",delivery+3*day);
            }
            if (hired) event(id,"hr","offer","offer",delivery+4*day);
            event(id,"hr",hired ? "hire" : "reject",hired ? "hired" : "rejected",delivery+5*day);
        }
    }

    private void event(long id,String actor,String action,String stage,long at) {
        db.update("INSERT INTO referral_event(referral_id,actor,operation,stage,occurred_ms) VALUES (?,?,?,?,?)",
                id,actor,action,stage,at);
    }

    private void member(String user,String name,String headline) {
        db.update("INSERT INTO member_account(username,password_hash) VALUES (?,?)",user,encoder.encode(java.util.UUID.randomUUID().toString()));
        db.update("INSERT INTO sample_profile(username,display_name,headline) VALUES (?,?,?)",user,name,headline);
        db.update("INSERT INTO career_profile(username,email) VALUES (?,?)",user,user+"@example.test");
    }

    private void link(String a,String b) {
        db.update("INSERT INTO member_connection VALUES (?,?,?,true,0)",a,b,a);
    }
}
