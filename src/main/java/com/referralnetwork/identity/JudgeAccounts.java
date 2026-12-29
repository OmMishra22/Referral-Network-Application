package com.referralnetwork.identity;

import org.springframework.beans.factory.annotation.Value;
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
    private final String password;

    JudgeAccounts(JdbcTemplate db,PasswordEncoder encoder,@Value("${JUDGE_PASSWORD}") String password) {
        this.db=db;
        this.encoder=encoder;
        this.password=password;
    }

    @Override
    @Transactional
    public void run(ApplicationArguments args) {
        if (!"referral_judge".equals(db.queryForObject("SELECT DATABASE()",String.class)) || !Staff.valid(password))
            throw new IllegalStateException("Use the isolated judge database and a dedicated demo password.");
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
    }

    private void member(String user,String name,String headline) {
        db.update("INSERT INTO member_account(username,password_hash) VALUES (?,?)",user,encoder.encode(password));
        db.update("INSERT INTO sample_profile(username,display_name,headline) VALUES (?,?,?)",user,name,headline);
        db.update("INSERT INTO career_profile(username,email) VALUES (?,?)",user,user+"@example.test");
    }

    private void link(String a,String b) {
        db.update("INSERT INTO member_connection VALUES (?,?,?,true,0)",a,b,a);
    }
}
