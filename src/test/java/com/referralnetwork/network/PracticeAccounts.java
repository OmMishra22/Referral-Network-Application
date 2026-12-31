package com.referralnetwork.network;

import java.time.Duration;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.context.annotation.Profile;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.*;

// Test classpath only. Production and judge JARs never contain this runner.
@Profile("members & practice & !hosted & !judge")
@Component
class PracticeAccounts implements ApplicationRunner {
    private final JdbcTemplate db;
    private final PasswordEncoder encoder;
    private final Connections edges;
    private final Referrals referrals;
    private final Recruitment hiring;
    private final String password;
    private final String url;

    PracticeAccounts(JdbcTemplate db, PasswordEncoder encoder, Connections edges, Referrals referrals,
                     Recruitment hiring,@Value("${PRACTICE_LOGIN}") String password,
                     @Value("${spring.datasource.url}") String url) {
        this.db=db;
        this.encoder=encoder;
        this.edges=edges;
        this.referrals=referrals;
        this.hiring=hiring;
        this.password=password;
        this.url=url;
    }

    static void check(String url,String schema,String user) {
        if (!"jdbc:mysql://127.0.0.1:3316/referral_practice".equals(url)
                || !"referral_practice".equals(schema) || !"practice_app".equals(user))
            throw new IllegalStateException("Practice requires the isolated local MySQL instance.");
    }

    @org.springframework.context.event.EventListener(org.springframework.boot.context.event.ApplicationReadyEvent.class)
    public void ready() {
        System.out.println("Practice ready - open http://127.0.0.1:3016/login");
    }

    @Override
    @Transactional(isolation=Isolation.READ_COMMITTED)
    public void run(ApplicationArguments args) {
        check(url,db.queryForObject("SELECT DATABASE()",String.class),
            db.queryForObject("SELECT SUBSTRING_INDEX(CURRENT_USER(),'@',1)",String.class));
        if (password.length()<15 || password.length()>64 || password.isBlank())
            throw new IllegalStateException("Use the practice launcher.");
        if (db.queryForObject("SELECT COUNT(*) FROM member_account",Integer.class)>0) return;
        if (db.queryForObject("SELECT COUNT(*) FROM pilot_admin",Integer.class)>0)
            throw new IllegalStateException("Use a fresh practice database without admin bootstrap.");

        db.update("""
            INSERT INTO pilot_admin(username,password_hash,review_hr,manage_admins,view_audit)
            VALUES ('admin.practice',?,true,true,true)
            """,encoder.encode(password));
        member("try_hr","Mira Shah","Maple Studio recruiter");
        member("try_other","Arun Das","Second Maple recruiter");
        db.update("INSERT INTO demo_hr_membership VALUES ('try_hr',1),('try_other',1)");
        db.update("INSERT INTO job_role(company_id,title) VALUES (1,'Platform engineer'),(2,'UX researcher')");
        member("try_pending","Pia Roy","Recruiter awaiting approval");
        db.update("UPDATE career_profile SET requested_company=2 WHERE username='try_pending'");
        member("try_first","Sam Kapoor","Platform engineer");
        member("try_second","Noor Singh","Engineering manager");
        member("try_route","Ava Rao","Product lead");
        member("try_source","Mohan Shah","Team lead");
        member("try_fresh","Leena Bose","Developer");
        member("try_guest","Jordan Bell","Independent professional");
        link("try_fresh","try_first");
        link("try_first","try_hr");
        link("try_first","try_second");
        link("try_route","try_second");
        link("try_second","try_hr");
        link("try_source","try_hr");
        edges.change(()->"try_fresh",new Connections.Change("try_hr","invite",null));

        long due=request("new","Neha Roy","API engineer","try_first",false);
        db.update("UPDATE referral_case SET deadline=? WHERE id=?",System.currentTimeMillis()+Duration.ofHours(20).toMillis(),due);
        long waiting=request("vouch","Aria Sen","Analyst","try_first",false);
        act("try_first",waiting,"accept");
        long consent=request("consent","Zoya Rao","Java developer","try_first",false);
        act("try_first",consent,"accept");
        referrals.act(()->"try_first",new Referrals.Action(consent,"propose","try_hr","We worked together.",null,null,true));
        long hold=request("hold","Ken Li","UX designer","try_first",false);
        act("try_first",hold,"hold");

        long hop=request("handoff","Noah Lee","Data engineer","try_route",false);
        act("try_route",hop,"accept");
        referrals.act(()->"try_route",new Referrals.Action(hop,"delegate","try_second","We built a dashboard together.",null,null,true));
        long second=request("two","Isha Patel","Cloud engineer","try_route",true);
        act("try_route",second,"accept");
        act("try_route",second,"delegate");
        long choosing=request("choose","Jai Singh","Infrastructure engineer","try_route",true);
        act("try_route",choosing,"accept");
        act("try_route",choosing,"delegate");
        act("try_second",choosing,"accept");
        long routed=request("routed","Emi Liu","Mobile engineer","try_route",true);
        act("try_route",routed,"accept");
        act("try_route",routed,"delegate");
        act("try_second",routed,"accept");
        act("try_second",routed,"propose");
        hiring.priority(()->"try_hr",new Recruitment.Priority(routed,5));

        long interview=deliver("interview","Vihaan Sen","Site reliability engineer");
        act("try_hr",interview,"screen");
        act("try_hr",interview,"interview");
        hiring.follow(()->"try_hr",new Recruitment.FollowUp(interview,System.currentTimeMillis()-60000));
        long offer=deliver("offer","Dia Kumar","Product designer");
        act("try_hr",offer,"screen");
        act("try_hr",offer,"interview");
        act("try_hr",offer,"offer");
        long rejected=deliver("rejected","Gia Khan","Product manager");
        act("try_hr",rejected,"reject");
        long hired=deliver("hired","Omar Ali","UI engineer");
        for(String action:new String[]{"screen","interview"}) act("try_hr",hired,action);
        db.update("UPDATE referral_case SET interview_ms=? WHERE id=?",System.currentTimeMillis()-1,hired);
        for(String action:new String[]{"attended","offer","hire"}) act("try_hr",hired,action);
        // Let the same professional exercise both sides of the workflow. Five decided
        // referrals from distinct candidates make one opt-in score observable in practice.
        for(String applicant:new String[]{"try_first","try_second","try_route"}) {
            link(applicant,"try_source");
            referrals.request(()->applicant,new Referrals.Request("try_source",1,null,"Technical lead","","",
                null,true,true,null,applicant+"@example.test",true));
            long historical=db.queryForObject("SELECT MAX(id) FROM referral_case WHERE candidate=?",Long.class,applicant);
            act("try_source",historical,"accept");
            act("try_source",historical,"propose");
            act("try_hr",historical,"shortlist");
            act("try_hr",historical,"reject");
        }
        edges.preference(()->"try_source",new Connections.Preference(true));
        edges.preference(()->"try_guest",new Connections.Preference(true));
        long closed=deliver("closed","Ira Sen","Content designer");
        act("try_hr",closed,"shortlist");
        act("try_hr",closed,"close");
        long withdrawn=deliver("withdrawn","Leo Das","Operations analyst");
        act("try_withdrawn",withdrawn,"withdraw");
        long declined=request("declined","Sai Kumar","Writer","try_source",false);
        act("try_source",declined,"decline");
        long expired=request("expired","Anna Gupta","Test engineer","try_source",false);
        db.update("UPDATE referral_case SET deadline=? WHERE id=?",System.currentTimeMillis()-1,expired);
        long screening=deliver("screen","Ria Kumar","Data analyst");
        act("try_hr",screening,"screen");
        long shortlist=deliver("shortlist","Sara Bell","Business analyst");
        act("try_hr",shortlist,"shortlist");
        long queued=deliver("queue","Alia Chen","Software engineer");
        act("try_hr",queued,"hold");
    }

    private void member(String user,String name,String headline) {
        db.update("INSERT INTO member_account(username,password_hash) VALUES (?,?)",user,encoder.encode(password));
        db.update("INSERT INTO sample_profile(username,display_name,headline,skills) VALUES (?,?,?,?)",
            user,name,headline,"Collaboration, communication");
        db.update("INSERT INTO career_profile(username,email,location) VALUES (?,?,'Pune')",user,user+"@example.test");
    }

    private void link(String sender,String recipient) {
        edges.change(()->sender,new Connections.Change(recipient,"invite",null));
        edges.change(()->recipient,new Connections.Change(sender,"accept",null));
    }

    private long request(String suffix,String name,String title,String source,boolean advance) {
        String user="try_"+suffix;
        member(user,name,title);
        link(user,source);
        referrals.request(()->user,new Referrals.Request(source,1,null,title,"","Fictional application for local testing",
            null,true,advance,null,advance?user+"@example.test":null,true));
        return db.queryForObject("SELECT id FROM referral_case WHERE candidate=?",Long.class,user);
    }

    private long deliver(String suffix,String name,String title) {
        long id=request(suffix,name,title,"try_source",true);
        act("try_source",id,"accept");
        act("try_source",id,"propose");
        return id;
    }

    private void act(String who,long id,String action) {
        String target=switch(action) {
            case "delegate" -> "try_second";
            case "propose" -> "try_hr";
            default -> null;
        };
        Long time=action.equals("interview") ? System.currentTimeMillis()+Duration.ofHours(2).toMillis() : null;
        referrals.act(()->who,new Referrals.Action(id,action,target,
            target==null?null:"We worked together on a reporting project.",null,time,false));
    }
}
