package com.referralnetwork.identity;

import org.junit.jupiter.api.*;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.ResultActions;
import org.springframework.transaction.annotation.Transactional;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@SpringBootTest
@ActiveProfiles("members")
@AutoConfigureMockMvc
@Transactional
class NetworkIT {
    @org.springframework.test.context.bean.override.mockito.MockitoBean PdfScanner scanner;
    @Autowired MockMvc mvc;
    @Autowired JdbcTemplate db;

    ResultActions send(String who, String path, String payload) throws Exception {
        return mvc.perform(post("/api/" + path).with(user(who).roles("PROFESSIONAL")).with(csrf())
            .contentType("application/json").content(payload));
    }

    void connect(String a, String b) throws Exception {
        send(a,"connections","{\"peer\":\""+b+"\",\"action\":\"invite\"}").andExpect(status().isOk());
        send(a,"connections","{\"peer\":\""+b+"\",\"action\":\"accept\"}").andExpect(status().isConflict());
        send(b,"connections","{\"peer\":\""+a+"\",\"action\":\"accept\"}").andExpect(status().isOk());
    }

    @Test void memberPilotDeniesJudgeSelection() throws Exception {
        send("alice_test","judge/login","{\"account\":\"judge_hr\"}").andExpect(status().isForbidden());
    }

    @Test void recipientControlsAcceptance() throws Exception {
        for (String key : new String[]{"alice_test","ben_test"})
            db.update("INSERT INTO sample_profile(username,display_name) VALUES (?,?)",key,key);
        send("alice_test","connections","{\"peer\":\"alice_test\",\"action\":\"invite\"}").andExpect(status().isBadRequest());
        connect("alice_test","ben_test");
        mvc.perform(get("/api/network").with(user("alice_test").roles("PROFESSIONAL")))
            .andExpect(jsonPath("$.connections[0].status").value("accepted"))
            .andExpect(jsonPath("$.connections[0].peer").value("ben_test"))
            .andExpect(jsonPath("$.connections[0].email").doesNotExist());
    }

    ResultActions action(String who, long id, String action) throws Exception {
        return send(who,"referrals/act","""
            {"id":%d,"action":"%s","recipient":"cam_test","email":"alice@example.test","vouch":"We delivered a Java project together."}
            """.formatted(id,action));
    }

    @Test void disclosureRequiresCandidateAndWithdrawalRevokesAccess() throws Exception {
        for (String key : new String[]{"alice_test","ben_test","cam_test","eve_test"})
            db.update("INSERT INTO sample_profile(username,display_name) VALUES (?,?)",key,key);
        db.update("INSERT INTO demo_hr_membership VALUES ('cam_test',1)");
        db.update("INSERT INTO career_profile(username,email,mobile) VALUES ('alice_test','old@example.test','5551234567')");
        byte[] pdf="%PDF-1.7\nTest\n%%EOF".getBytes();
        send("alice_test","me/resume","{\"data\":\"bm90cGRm\"}").andExpect(status().isBadRequest());
        send("alice_test","me/resume","{\"data\":\""+java.util.Base64.getEncoder().encodeToString(pdf)+"\"}")
            .andExpect(status().isOk());
        String revision=db.queryForObject("SELECT revision FROM member_resume WHERE username='alice_test'",String.class);
        String request = """
            {"referrer":"ben_test","company":1,"title":"Developer","note":"Available in July","revision":"%s"}
            """.formatted(revision);
        send("alice_test","referrals",request).andExpect(status().isForbidden());
        send("alice_test","referrals",request.replace("ben_test","alice_test"))
            .andExpect(status().isForbidden());
        connect("alice_test","ben_test");
        send("alice_test","referrals",request).andExpect(status().isOk());
        long id = db.queryForObject("SELECT MAX(id) FROM referral_case WHERE candidate='alice_test'",Long.class);
        action("eve_test",id,"accept").andExpect(status().isForbidden());
        action("ben_test",id,"accept").andExpect(status().isOk());
        action("ben_test",id,"propose").andExpect(status().isForbidden());
        connect("ben_test","cam_test");
        action("ben_test",id,"propose").andExpect(status().isOk());
        mvc.perform(get("/api/network").with(user("cam_test").roles("HR"))).andExpect(jsonPath("$.cases").isEmpty());
        mvc.perform(get("/api/network").with(user("alice_test").roles("PROFESSIONAL")))
            .andExpect(jsonPath("$.cases[0].recipient").value("cam_test"))
            .andExpect(jsonPath("$.cases[0].vouch").value("We delivered a Java project together."));
        mvc.perform(get("/api/notifications").with(user("cam_test").roles("HR")))
            .andExpect(jsonPath("$.items[?(@.title == 'A referral is ready for HR review')]").isEmpty());
        String document="/api/me/resume?referral="+id;
        mvc.perform(get(document).with(user("cam_test").roles("HR"))).andExpect(status().isNotFound());
        mvc.perform(get(document).with(user("ben_test").roles("PROFESSIONAL"))).andExpect(status().isNotFound());
        db.update("UPDATE member_resume SET document='replaced' WHERE username='alice_test'");
        action("ben_test",id,"approve").andExpect(status().isForbidden());
        action("alice_test",id,"approve").andExpect(status().isPreconditionFailed());
        db.update("UPDATE career_profile SET email='alice@example.test' WHERE username='alice_test'");
        connection("ben_test","cam_test","remove").andExpect(status().is(422));
        connection("alice_test","ben_test","remove").andExpect(status().is(422));
        db.update("UPDATE demo_hr_membership SET company_id=2 WHERE username='cam_test'");
        action("alice_test",id,"approve").andExpect(status().isForbidden());
        db.update("DELETE FROM demo_hr_membership WHERE username='cam_test'");
        action("alice_test",id,"approve").andExpect(status().isForbidden());
        mvc.perform(get(document).with(user("cam_test").roles("HR"))).andExpect(status().isNotFound());
        db.update("INSERT INTO demo_hr_membership VALUES ('cam_test',1)");
        action("alice_test",id,"approve").andExpect(status().isOk());
        db.update("UPDATE career_profile SET email='later@example.test' WHERE username='alice_test'");
        mvc.perform(get("/api/network").with(user("ben_test").roles("PROFESSIONAL")))
            .andExpect(jsonPath("$.cases[0].contactEmail").doesNotExist());
        mvc.perform(get("/api/network").with(user("cam_test").roles("HR")))
            .andExpect(jsonPath("$.cases[0].contactEmail").value("alice@example.test"))
            .andExpect(jsonPath("$.cases[0].mobile").doesNotExist());
        mvc.perform(get(document).with(user("cam_test").roles("HR"))).andExpect(content().bytes(pdf));
        mvc.perform(get("/api/notifications").with(user("cam_test").roles("HR")))
            .andExpect(jsonPath("$.items[0].title").value("A referral is ready for HR review"))
            .andExpect(jsonPath("$.items[0].note").doesNotExist());
        mvc.perform(get(document).with(user("eve_test").roles("PROFESSIONAL"))).andExpect(status().isNotFound());
        send("ben_test","referrals","{\"referrer\":\"alice_test\",\"company\":2,\"title\":\"QA\"}")
            .andExpect(status().isConflict());
        mvc.perform(get("/api/network").with(user("cam_test").roles("HR")))
            .andExpect(jsonPath("$.cases[0].note").value("Available in July"));
        send("alice_test","referrals",request).andExpect(status().isConflict());
        action("alice_test",id,"withdraw").andExpect(status().isOk());
        for (String recipient : new String[]{"cam_test","ben_test"}) {
            mvc.perform(get("/api/notifications").with(user(recipient).roles("PROFESSIONAL")))
                .andExpect(jsonPath("$.items[0].title").value("A referral was withdrawn"))
                .andExpect(jsonPath("$.items[0].caseId").doesNotExist())
                .andExpect(jsonPath("$.items[0].delivery").value("OFF"));
        }
        history("alice_test",id).andExpect(jsonPath("$[0].action").value("withdraw"));
        history("cam_test",id).andExpect(status().isNotFound());
        org.junit.jupiter.api.Assertions.assertEquals(0,db.queryForObject(
            "SELECT COUNT(*) FROM member_notice WHERE case_id=?",Integer.class,id));
        mvc.perform(get(document).with(user("cam_test").roles("HR"))).andExpect(status().isNotFound());
        mvc.perform(get("/api/network").with(user("cam_test").roles("HR"))).andExpect(jsonPath("$.cases").isEmpty());
        mvc.perform(get("/api/network").with(user("ben_test").roles("PROFESSIONAL"))).andExpect(jsonPath("$.cases").isEmpty());
        send("alice_test","referrals",request).andExpect(status().isOk());
    }

    @Test void holdsRemindersAndDeadlinesDoNotGrantAccess() throws Exception {
        for (String key : new String[]{"alice_test","ben_test"})
            db.update("INSERT INTO sample_profile(username,display_name) VALUES (?,?)",key,key);
        connect("alice_test","ben_test");
        String request = """
            {"referrer":"ben_test","company":1,"title":"Developer"}
            """;
        send("alice_test","referrals",request.replace("Developer\"","Developer\",\"link\":\"javascript:void(0)\""))
            .andExpect(status().isBadRequest());
        send("alice_test","referrals",request).andExpect(status().isOk());
        long id = db.queryForObject("SELECT MAX(id) FROM referral_case WHERE candidate='alice_test'",Long.class);
        action("ben_test",id,"hold").andExpect(status().isOk());
        action("ben_test",id,"accept").andExpect(status().isConflict());
        db.update("UPDATE referral_case SET hold_until=1 WHERE id=?",id);
        action("ben_test",id,"accept").andExpect(status().isOk());
        action("alice_test",id,"remind").andExpect(status().isOk());
        action("alice_test",id,"remind").andExpect(status().isConflict());
        db.update("UPDATE referral_case SET deadline=1 WHERE id=?",id);
        action("ben_test",id,"propose").andExpect(status().isGone());
        action("alice_test",id,"withdraw").andExpect(status().isGone());
        mvc.perform(get("/api/network").with(user("ben_test").roles("PROFESSIONAL"))).andExpect(jsonPath("$.cases").isEmpty());
    }

    @Test void postedJobMustBeOpenAndAtRightCompany() throws Exception {
        for (String key : new String[]{"alice_test","ben_test"})
            db.update("INSERT INTO sample_profile(username,display_name) VALUES (?,?)",key,key);
        connect("alice_test","ben_test");
        db.update("INSERT INTO job_role(company_id,title) VALUES (1,'Test Developer')");
        long job = db.queryForObject("SELECT LAST_INSERT_ID()",Long.class);
        String request = """
            {"referrer":"ben_test","company":1,"job":%d,"title":"Wrong title"}
            """.formatted(job);
        send("alice_test","referrals",request.replace("company\":1","company\":2")).andExpect(status().isBadRequest());
        send("alice_test","referrals",request).andExpect(status().isOk());
        mvc.perform(get("/api/network").with(user("ben_test").roles("PROFESSIONAL")))
            .andExpect(jsonPath("$.cases[0].title").value("Test Developer"));
        send("alice_test","referrals","""
            {"referrer":"ben_test","company":1,"title":"  TEST   developer "}
            """).andExpect(status().isConflict()).andExpect(jsonPath("$.code").value("duplicate_request"));
        send("ben_test","network","{\"candidate\":\"TEST DEVELOPER\"}").andExpect(jsonPath("$.cases").isEmpty());
        send("ben_test","network","{\"candidate\":\"ALICE\"}").andExpect(jsonPath("$.cases[0].candidateName").value("alice_test"));
        db.update("UPDATE job_role SET is_open=false WHERE id=?",job);
        send("alice_test","referrals",request).andExpect(status().isBadRequest());
    }

    @Test void nameFilterPrecedesPaginationAndPreservesAccess() throws Exception {
        for (String key : new String[]{"alice_test","ben_test","eve_test"})
            db.update("INSERT INTO sample_profile(username,display_name) VALUES (?,?)",key,key);
        for (int i=0;i<51;i++) {
            db.update("""
                INSERT INTO referral_case(candidate,candidate_name,referrer,company_id,title,stage)
                VALUES ('alice_test',?,'ben_test',1,'Engineer','delivered')
                """,i==0 ? "Earlier Name" : "New Name");
        }
        db.update("UPDATE referral_case SET stage='interview',interview_ms=? WHERE candidate_name='Earlier Name' AND candidate='alice_test'",
            System.currentTimeMillis()+3600000);
        send("alice_test","network","{}").andExpect(jsonPath("$.cases[0].stage").value("interview"));
        String filter="{\"candidate\":\"earlier\"}";
        send("ben_test","network",filter).andExpect(jsonPath("$.cases.length()").value(1))
            .andExpect(jsonPath("$.cases[0].candidateName").value("Earlier Name"));
        send("ben_test","network","{\"lane\":\"candidate\"}").andExpect(jsonPath("$.cases").isEmpty());
        send("ben_test","network","{\"lane\":\"first\"}").andExpect(jsonPath("$.cases.length()").value(10)).andExpect(jsonPath("$.more.page").value(true));
        send("alice_test","network","{\"lane\":\"first\"}").andExpect(jsonPath("$.cases").isEmpty());
        send("eve_test","network",filter).andExpect(jsonPath("$.cases").isEmpty());
    }

    @Test void requestsUseSlotsAndDeclineReleasesOne() throws Exception {
        for (String key : new String[]{"alice_test","ben_test"})
            db.update("INSERT INTO sample_profile(username,display_name) VALUES (?,?)",key,key);
        connect("alice_test","ben_test");
        String request = """
            {"referrer":"ben_test","company":1,"title":"Developer"}
            """;
        for (int i=0;i<5;i++) send("alice_test","referrals",request.replace("Developer","Developer "+i)).andExpect(status().isOk());
        send("alice_test","referrals",request).andExpect(status().isTooManyRequests());
        long id=db.queryForObject("SELECT MAX(id) FROM referral_case WHERE candidate='alice_test'",Long.class);
        action("ben_test",id,"decline").andExpect(status().isOk());
        action("alice_test",id,"withdraw").andExpect(status().isConflict());
        send("alice_test","referrals",request).andExpect(status().isOk());
    }

    ResultActions connection(String who,String peer,String action) throws Exception {
        return send(who,"connections","""
            {"peer":"%s","action":"%s"}
            """.formatted(peer,action));
    }

    @Test void onlySenderCancelsAndEitherSideCanDisconnect() throws Exception {
        for (String key : new String[]{"alice_test","ben_test"})
            db.update("INSERT INTO sample_profile(username,display_name) VALUES (?,?)",key,key);
        connection("alice_test","ben_test","invite").andExpect(status().isOk());
        connection("alice_test","ben_test","invite").andExpect(status().isConflict());
        connection("ben_test","alice_test","cancel").andExpect(status().isConflict());
        connection("alice_test","ben_test","cancel").andExpect(status().isOk());
        connection("ben_test","alice_test","accept").andExpect(status().isConflict());
        connect("alice_test","ben_test");
        connection("alice_test","ben_test","cancel").andExpect(status().isConflict());
        connection("ben_test","alice_test","remove").andExpect(status().isOk());
        connect("alice_test","ben_test");
        connection("alice_test","ben_test","remove").andExpect(status().isOk());
    }

    @org.junit.jupiter.params.ParameterizedTest
    @org.junit.jupiter.params.provider.ValueSource(strings={"reject","close"})
    void finalDecisionPreservesReservationAndHistory(String decision) throws Exception {
        for (String key : new String[]{"alice_test","ben_test","cam_test"})
            db.update("INSERT INTO sample_profile(username,display_name) VALUES (?,?)",key,key);
        db.update("INSERT INTO demo_hr_membership VALUES ('cam_test',1)");
        db.update("INSERT INTO career_profile(username,email) VALUES ('alice_test','alice@example.test')");
        connect("alice_test","ben_test");
        connect("ben_test","cam_test");
        String request = """
            {"referrer":"ben_test","company":1,"title":"Developer"}
            """;
        send("alice_test","referrals",request).andExpect(status().isOk());
        long id=db.queryForObject("SELECT MAX(id) FROM referral_case WHERE candidate='alice_test'",Long.class);
        action("ben_test",id,"accept").andExpect(status().isOk());
        action("ben_test",id,"propose").andExpect(status().isOk());
        action("alice_test",id,"approve").andExpect(status().isOk());
        if (decision.equals("close")) action("cam_test",id,"shortlist").andExpect(status().isOk());
        connection("cam_test","ben_test","remove").andExpect(status().is(422));
        action("cam_test",id,decision).andExpect(status().isOk());
        connection("cam_test","ben_test","remove").andExpect(status().isOk());
        action("alice_test",id,"withdraw").andExpect(status().isConflict());
        send("alice_test","referrals",request).andExpect(status().isConflict());
        mvc.perform(get("/api/network").with(user("cam_test").roles("HR")))
            .andExpect(jsonPath("$.cases[0].stage").value(decision.equals("close")?"closed":"rejected"));
    }

    @Test void discoveryShowsOnlyPublicFieldsAndHonorsCursor() throws Exception {
        for (String key : new String[]{"alice_test","ben_test","ben_two"})
            db.update("INSERT INTO sample_profile(username,display_name) VALUES (?,?)",key,key);
        mvc.perform(get("/api/connections").param("prefix","ben_").param("after","ben_test")
            .with(user("alice_test").roles("PROFESSIONAL")))
            .andExpect(jsonPath("$[0].peer").value("ben_two"))
            .andExpect(jsonPath("$[0].email").doesNotExist())
            .andExpect(jsonPath("$[0].headline").doesNotExist());
        connect("alice_test","ben_two");
        mvc.perform(get("/api/connections").param("prefix","ben_").param("after","ben_test")
            .with(user("alice_test").roles("PROFESSIONAL"))).andExpect(jsonPath("$").isEmpty());
    }

    @org.junit.jupiter.params.ParameterizedTest
    @org.junit.jupiter.params.provider.ValueSource(booleans={false,true})
    void twoReferrersRespectEachHandoff(boolean advance) throws Exception {
        for (String key : new String[]{"alice_test","ben_test","cam_test","dan_test","eve_test"})
            db.update("INSERT INTO sample_profile(username,display_name) VALUES (?,?)",key,key);
        db.update("INSERT INTO demo_hr_membership VALUES ('cam_test',1)");
        db.update("INSERT INTO career_profile(username,email,experience) VALUES ('alice_test','alice@example.test','Built a simulator')");
        db.update("INSERT INTO member_resume VALUES ('alice_test',?, 'pdf')","a".repeat(36));
        connect("alice_test","ben_test");
        connect("ben_test","dan_test");
        connect("dan_test","cam_test");
        send("alice_test","referrals","""
            {"referrer":"ben_test","company":1,"title":"QA","share":true,"revision":"%s",
            "allowHidden":true,"advance":%s,"email":"alice@example.test"}
            """.formatted("a".repeat(36),advance)).andExpect(status().isOk());
        long id=db.queryForObject("SELECT MAX(id) FROM referral_case WHERE candidate='alice_test'",Long.class);
        String file="/api/me/resume?referral="+id;
        mvc.perform(get(file).with(user("ben_test").roles("PROFESSIONAL"))).andExpect(status().isOk());
        action("ben_test",id,"accept").andExpect(status().isOk());
        String via="""
            {"id":%d,"action":"delegate","recipient":"dan_test","hide":true,"vouch":"Worked together"}
            """.formatted(id);
        send("ben_test","referrals/act",via.replace("dan_test","eve_test")).andExpect(status().isForbidden());
        send("ben_test","referrals/act",via).andExpect(status().isOk());
        if (!advance) {
            mvc.perform(get(file).with(user("dan_test").roles("PROFESSIONAL"))).andExpect(status().isNotFound());
            mvc.perform(get("/api/network").with(user("dan_test").roles("PROFESSIONAL"))).andExpect(jsonPath("$.cases").isEmpty());
            action("dan_test",id,"accept").andExpect(status().isForbidden());
            action("alice_test",id,"approveSecond").andExpect(status().isOk());
        }
        db.update("UPDATE career_profile SET experience='Edited' WHERE username='alice_test'");
        mvc.perform(get(file).with(user("dan_test").roles("PROFESSIONAL"))).andExpect(status().isOk());
        send("dan_test","network","{\"lane\":\"second\"}")
            .andExpect(jsonPath("$.cases[0].career").value(org.hamcrest.Matchers.containsString("Built a simulator")))
            .andExpect(jsonPath("$.cases[0].contactEmail").doesNotExist());
        // Before acceptance Referrer 2 still has five slots. Accepting needs one free slot.
        connect("eve_test","dan_test");
        for (int i=0;i<5;i++) send("eve_test","referrals","""
            {"referrer":"dan_test","company":2,"title":"Role %d"}
            """.formatted(i)).andExpect(status().isOk());
        action("dan_test",id,"accept").andExpect(status().isTooManyRequests());
        long spare=db.queryForObject("SELECT MAX(id) FROM referral_case WHERE candidate='eve_test'",Long.class);
        action("eve_test",spare,"withdraw").andExpect(status().isOk());
        action("dan_test",id,"accept").andExpect(status().isOk());
        send("eve_test","referrals","""
            {"referrer":"dan_test","company":2,"title":"Another"}
            """).andExpect(status().isTooManyRequests());
        connection("dan_test","ben_test","remove").andExpect(status().is(422));
        action("ben_test",id,"propose").andExpect(status().isForbidden());
        send("dan_test","referrals/act",via).andExpect(status().isForbidden());
        send("dan_test","referrals/act","""
            {"id":%d,"action":"propose","hide":true,"recipient":"cam_test"}
            """.formatted(id)).andExpect(status().isOk());
        send("alice_test","network","{}")
            .andExpect(jsonPath("$.cases[0].second").value("[referrer]"))
            .andExpect(jsonPath("$.cases[0].recipient").value("[hr]"))
            .andExpect(org.springframework.test.web.servlet.result.MockMvcResultMatchers.content().string(
                org.hamcrest.Matchers.not(org.hamcrest.Matchers.containsString("cam_test"))));
        if (!advance) {
            mvc.perform(get(file).with(user("cam_test").roles("HR"))).andExpect(status().isNotFound());
            action("alice_test",id,"approve").andExpect(status().isOk());
        }
        mvc.perform(get("/api/network").with(user("cam_test").roles("HR")))
            .andExpect(jsonPath("$.cases[0].stage").value("delivered"))
            .andExpect(jsonPath("$.cases[0].contactEmail").value("alice@example.test"));
        action("cam_test",id,"screen").andExpect(status().isOk());
        history("alice_test",id).andExpect(jsonPath("$[0].actor").value("[hr]"))
            .andExpect(jsonPath("$[1].actor").value(advance?"[referrer]":"alice_test"))
            .andExpect(org.springframework.test.web.servlet.result.MockMvcResultMatchers.content().string(
                org.hamcrest.Matchers.not(org.hamcrest.Matchers.containsString("dan_test"))));
        connect("dan_test","alice_test");
        send("dan_test","referrals","{\"referrer\":\"alice_test\",\"company\":2,\"title\":\"QA\"}")
            .andExpect(status().isConflict());
        action("alice_test",id,"withdraw").andExpect(status().isOk());
        history("alice_test",id).andExpect(jsonPath("$[1].actor").value("[hr]"));
        for (String key : new String[]{"ben_test","dan_test","cam_test"}) {
            mvc.perform(get(file).with(user(key).roles("PROFESSIONAL"))).andExpect(status().isNotFound());
            mvc.perform(get("/api/notifications").with(user(key).roles("PROFESSIONAL")))
                .andExpect(jsonPath("$.items[0].title").value("A referral was withdrawn"));
        }
    }

    @org.junit.jupiter.params.ParameterizedTest
    @org.junit.jupiter.params.provider.ValueSource(strings={"first","second","reject","close"})
    void terminalCasesRevokeBothReferrers(String outcome) throws Exception {
        for (String key : new String[]{"alice_test","ben_test","cam_test","dan_test"})
            db.update("INSERT INTO sample_profile(username,display_name) VALUES (?,?)",key,key);
        db.update("INSERT INTO demo_hr_membership VALUES ('cam_test',1)");
        db.update("INSERT INTO career_profile(username,email,experience) VALUES ('alice_test','alice@example.test','Private career')");
        db.update("INSERT INTO member_resume VALUES ('alice_test',?, 'pdf')","a".repeat(36));
        connect("alice_test","ben_test");
        connect("ben_test","dan_test");
        connect("dan_test","cam_test");
        send("alice_test","referrals","""
            {"referrer":"ben_test","company":1,"title":"QA","share":true,"revision":"%s",
             "advance":true,"email":"alice@example.test"}
            """.formatted("a".repeat(36))).andExpect(status().isOk());
        long id=db.queryForObject("SELECT MAX(id) FROM referral_case WHERE candidate='alice_test'",Long.class);
        String file="/api/me/resume?referral="+id;
        mvc.perform(get(file).with(user("ben_test").roles("PROFESSIONAL"))).andExpect(status().isOk());
        if ("first".equals(outcome)) {
            action("ben_test",id,"decline").andExpect(status().isOk());
        } else {
            action("ben_test",id,"accept").andExpect(status().isOk());
            send("ben_test","referrals/act","""
                {"id":%d,"action":"delegate","recipient":"dan_test","vouch":"Worked together"}
                """.formatted(id)).andExpect(status().isOk());
            mvc.perform(get(file).with(user("dan_test").roles("PROFESSIONAL"))).andExpect(status().isOk());
            if ("second".equals(outcome)) {
                action("dan_test",id,"decline").andExpect(status().isOk());
            } else {
                action("dan_test",id,"accept").andExpect(status().isOk());
                action("dan_test",id,"propose").andExpect(status().isOk());
                if ("close".equals(outcome)) action("cam_test",id,"shortlist").andExpect(status().isOk());
                action("cam_test",id,outcome).andExpect(status().isOk());
                mvc.perform(get(file).with(user("cam_test").roles("HR"))).andExpect(status().isOk());
            }
        }
        for (String key : new String[]{"ben_test","dan_test"}) {
            if ("reject".equals(outcome)||"close".equals(outcome)) {
                String stage="reject".equals(outcome)?"rejected":"closed";
                send(key,"referrals/outcomes","{\"stage\":\""+stage+"\"}")
                    .andExpect(status().isOk()).andExpect(jsonPath("$.items[0].length()").value(4))
                    .andExpect(jsonPath("$.items[0].name").value("alice_test"))
                    .andExpect(jsonPath("$.items[0].company").isString())
                    .andExpect(jsonPath("$.items[0].role").value("QA"))
                    .andExpect(jsonPath("$.items[0].at").isNumber());
                mvc.perform(get("/api/notifications").with(user(key).roles("PROFESSIONAL")))
                    .andExpect(jsonPath("$.items[0].title").value("reject".equals(outcome)?"A referral was rejected":"A referral was closed"))
                    .andExpect(jsonPath("$.items[0].caseId").doesNotExist());
            }
            mvc.perform(get(file).with(user(key).roles("PROFESSIONAL"))).andExpect(status().isNotFound());
            mvc.perform(get("/api/network").with(user(key).roles("PROFESSIONAL")))
                .andExpect(jsonPath("$.cases").isEmpty());
        }
        mvc.perform(get(file).with(user("alice_test").roles("PROFESSIONAL"))).andExpect(status().isOk());
    }

    ResultActions hiring(String who,String path,String json) throws Exception {
        return mvc.perform(post("/api/hr/"+path).with(user(who).roles("HR")).with(csrf())
            .contentType("application/json").content(json));
    }

    ResultActions history(String who,long id) throws Exception {
        return mvc.perform(get("/api/referrals/history").param("referral",""+id)
            .with(user(who).roles("PROFESSIONAL")));
    }

    @Test void ownerPriorityAndFollowUpsStayPrivate() throws Exception {
        for (String key : new String[]{"alice_test","ben_test","cam_test","dan_test","eve_test","first_test"})
            db.update("INSERT INTO sample_profile(username,display_name) VALUES (?,?)",key,key);
        db.update("INSERT INTO demo_hr_membership VALUES ('cam_test',1),('eve_test',1)");
        for (String who : new String[]{"cam_test","eve_test"}) {
            for (String ref : new String[]{"ben_test","dan_test"}) {
                db.update("""
                    INSERT INTO referral_case(candidate,candidate_name,referrer,second_referrer,company_id,
                        title,recipient,stage,delivered_at)
                    VALUES ('alice_test','Alice',?,?,1,'Developer',?,'delivered',?)
                    """,ref.equals("ben_test")?"first_test":ref,ref.equals("ben_test")?ref:null,who,
                    ref.equals("ben_test")?1000:2000);
            }
        }
        long id=db.queryForObject("SELECT id FROM referral_case WHERE recipient='cam_test' AND second_referrer='ben_test'",Long.class);
        String rank="{\"id\":"+id+",\"priority\":5}";
        send("alice_test","hr/queue","{}").andExpect(status().isForbidden());
        hiring("cam_test","queue","{}").andExpect(jsonPath("$.items[0].finalReferrer").value("dan_test"))
            .andExpect(jsonPath("$.items[0].priority").value(3));
        hiring("eve_test","priority",rank).andExpect(status().isNotFound());
        hiring("cam_test","priority",rank.replace(":5}",":6}")).andExpect(status().isBadRequest());
        hiring("cam_test","priority",rank).andExpect(status().isOk());
        hiring("cam_test","follow-up","{\"id\":"+id+",\"at\":1234}").andExpect(status().isOk());
        hiring("cam_test","queue","{}").andExpect(jsonPath("$.items[0].id").value(id))
            .andExpect(jsonPath("$.items[0].priority").value(5)).andExpect(jsonPath("$.items[0].followUp").value(1234));
        hiring("eve_test","queue","{}").andExpect(jsonPath("$.items[0].finalReferrer").value("dan_test"))
            .andExpect(jsonPath("$.items[1].priority").value(3));
        send("alice_test","network","{}").andExpect(jsonPath("$.cases[*].priority").isEmpty())
            .andExpect(jsonPath("$.cases[*].followUp").isEmpty());
        for (String user : new String[]{"alice_test","first_test","ben_test"}) {
            send(user,"network","{}").andExpect(jsonPath("$.cases[*].privateNotes").isEmpty())
                .andExpect(jsonPath("$.cases[*].followUp").isEmpty())
                .andExpect(jsonPath("$.cases[*].priority").isEmpty());
        }
        history("alice_test",id).andExpect(jsonPath("$").isEmpty());
    }

    @org.junit.jupiter.params.ParameterizedTest
    @org.junit.jupiter.params.provider.ValueSource(strings={"attended","noShow"})
    void recruitmentTransitionsAndHistory(String decision) throws Exception {
        for (String key : new String[]{"alice_test","ben_test","cam_test","eve_test"})
            db.update("INSERT INTO sample_profile(username,display_name) VALUES (?,?)",key,key);
        db.update("INSERT INTO demo_hr_membership VALUES ('cam_test',1),('eve_test',1)");
        db.update("INSERT INTO career_profile(username,email) VALUES ('alice_test','alice@example.test')");
        connect("alice_test","ben_test");
        connect("ben_test","cam_test");
        send("alice_test","referrals","""
            {"referrer":"ben_test","company":1,"title":"QA","share":true,"advance":true,"email":"alice@example.test"}
            """).andExpect(status().isOk());
        long id=db.queryForObject("SELECT MAX(id) FROM referral_case WHERE candidate='alice_test'",Long.class);
        action("ben_test",id,"accept").andExpect(status().isOk());
        action("ben_test",id,"propose").andExpect(status().isOk());
        history("eve_test",id).andExpect(status().isNotFound());
        history("ben_test",id).andExpect(jsonPath("$[0].stage").value("delivered"));
        action("cam_test",id,"hire").andExpect(status().isConflict());
        action("cam_test",id,"screen").andExpect(status().isOk());
        action("cam_test",id,"interview").andExpect(status().isBadRequest());
        send("cam_test","referrals/act","""
            {"id":%d,"action":"interview","at":%d}
            """.formatted(id,System.currentTimeMillis()+86400000)).andExpect(status().isOk());
        action("cam_test",id,"offer").andExpect(status().isConflict());
        action("cam_test",id,"noShow").andExpect(status().isConflict());
        action("cam_test",id,"attended").andExpect(status().isConflict());
        db.update("UPDATE referral_case SET interview_ms=1 WHERE id=?",id);
        action("alice_test",id,"attended").andExpect(status().isForbidden());
        action("cam_test",id,decision).andExpect(status().isOk());
        action("cam_test",id,"noShow").andExpect(status().isConflict());
        action("cam_test",id,"attended").andExpect(status().isConflict());
        action("cam_test",id,"offer").andExpect(status().isOk());
        action("cam_test",id,"hire").andExpect(status().isOk());
        history("ben_test",id).andExpect(status().isNotFound());
        mvc.perform(get("/api/notifications").with(user("ben_test").roles("PROFESSIONAL")))
            .andExpect(jsonPath("$.items[0].kind").value("REFERRAL_HIRED"))
            .andExpect(jsonPath("$.items[0].title").value("A referral resulted in a hire"));
        mvc.perform(get("/api/notifications").with(user("alice_test").roles("PROFESSIONAL")))
            .andExpect(jsonPath("$.items[0].kind").value("HIRED"))
            .andExpect(jsonPath("$.items[0].title").value("You're hired!"));
        String query="{\"stage\":\"hired\"}";
        send("ben_test","referrals/outcomes",query).andExpect(jsonPath("$.items[0].length()").value(4))
            .andExpect(jsonPath("$.items[0].name").value("alice_test")).andExpect(jsonPath("$.items[0].role").value("QA"))
            .andExpect(jsonPath("$.items[0].company").isString()).andExpect(jsonPath("$.items[0].at").isNumber());
        send("alice_test","referrals/outcomes",query).andExpect(jsonPath("$.items").isEmpty());
        send("ben_test","referrals/outcomes","{\"stage\":\"withdrawn\"}").andExpect(status().isBadRequest());
        send("ben_test","network","{}").andExpect(jsonPath("$.outcomes.hired").value(1))
            .andExpect(jsonPath("$.outcomes.length()").value(3)).andExpect(jsonPath("$.cases").isEmpty());
        send("alice_test","hr/report","{}").andExpect(status().isForbidden());
        String range="{\"start\":1,\"end\":"+ (System.currentTimeMillis()+1000)+"}";
        hiring("cam_test","report",range).andExpect(jsonPath("$.received").value(1))
            .andExpect(jsonPath("$.reviewed").value(1)).andExpect(jsonPath("$.hired").value(1))
            .andExpect(jsonPath("$.interviewed").value(decision.equals("attended")?1:0)).andExpect(jsonPath("$.averageMs").isNumber());
        hiring("eve_test","report",range).andExpect(jsonPath("$.received").value(0));
        history("alice_test",id).andExpect(jsonPath("$[0].stage").value("hired"))
            .andExpect(jsonPath("$[0].actor").value("cam_test")).andExpect(jsonPath("$[0].at").isNumber())
            .andExpect(jsonPath("$[7].action").value("request"));
        action("alice_test",id,"withdraw").andExpect(status().isConflict());
        hiring("cam_test","queue","{}").andExpect(jsonPath("$.items").isEmpty());
    }
    @Test void unavailableOrFlaggedScanNeverReplacesResume() throws Exception {
        db.update("INSERT INTO sample_profile(username,display_name) VALUES ('alice_test','Alice')");
        db.update("INSERT INTO member_resume VALUES ('alice_test',?, 'old')","a".repeat(36));
        String body="{\"data\":\""+java.util.Base64.getEncoder().encodeToString("%PDF-1.7\nTest\n%%EOF".getBytes())+"\"}";
        for(int statusCode : new int[]{503,422}) {
            org.mockito.Mockito.doThrow(new org.springframework.web.server.ResponseStatusException(
                org.springframework.http.HttpStatus.valueOf(statusCode))).when(scanner).scan(org.mockito.Mockito.any());
            send("alice_test","me/resume",body).andExpect(status().is(statusCode));
            Assertions.assertEquals("a".repeat(36),db.queryForObject("SELECT revision FROM member_resume WHERE username='alice_test'",String.class));
        }
    }

    @Test void discoveryIncludesAllAndRankUsesOnlyDecidedOutcomes() throws Exception {
        for(String key:new String[]{"alice_test","ben_test","cam_test","dan_test","eve_test"})
            db.update("INSERT INTO sample_profile(username,display_name) VALUES (?,?)",key,key);
        db.update("INSERT INTO demo_hr_membership VALUES ('cam_test',1)");
        String discover="{\"discover\":true,\"search\":\"ben_test\"}";
        hiring("cam_test","sources",discover).andExpect(jsonPath("$.items[0].peer").value("ben_test"));
        for(int i=0;i<5;i++){
            db.update("""
                INSERT INTO referral_case(candidate,candidate_name,referrer,company_id,title,stage,recipient,delivered_at)
                VALUES (?,'Fictional','ben_test',1,'Engineer','hired','cam_test',10)
                """,i==4?"eve_test":i%2==0?"alice_test":"dan_test");
            var id=db.queryForObject("SELECT MAX(id) FROM referral_case",Long.class);
            db.update("""
                INSERT INTO referral_event(referral_id,actor,operation,stage,occurred_ms)
                VALUES (?,'ben_test','accept','accepted',2),(?,'cam_test','attended','interview',20),(?,'cam_test','hire','hired',30)
                """,id,id,id);
            if(i==3)hiring("cam_test","sources",discover).andExpect(jsonPath("$.items[0].credibility").doesNotExist());
        }
        hiring("cam_test","sources",discover).andExpect(jsonPath("$.items[0].credibility").value(org.hamcrest.Matchers.allOf(
                org.hamcrest.Matchers.greaterThanOrEqualTo(40.0),org.hamcrest.Matchers.lessThanOrEqualTo(80.0)),Double.class))
            .andExpect(jsonPath("$.items[0].priority").doesNotExist()).andExpect(jsonPath("$.items[0].rankScore").doesNotExist());
        connect("cam_test","ben_test");
        hiring("cam_test","sources",discover).andExpect(jsonPath("$.items").isEmpty());
        var ranked=hiring("cam_test","sources","{}").andExpect(status().isOk()).andReturn().getResponse().getContentAsString();
        double score=com.jayway.jsonpath.JsonPath.<Number>read(ranked,"$.items[0].credibility").doubleValue();
        double rank=com.jayway.jsonpath.JsonPath.<Number>read(ranked,"$.items[0].rankScore").doubleValue();
        Assertions.assertEquals(35+.3*score,rank,.006);
    }

    @Test void invitePriorityAndPartialNameSearch() throws Exception {
        for(String key:new String[]{"cam_test","ben_test"})
            db.update("INSERT INTO sample_profile(username,display_name) VALUES (?,?)",key,"Nora Hill");
        db.update("INSERT INTO demo_hr_membership VALUES ('cam_test',1)");
        for(String term:new String[]{"RA hi","en_te"})
            mvc.perform(get("/api/connections").param("prefix",term).with(user("cam_test").roles("HR")))
                .andExpect(jsonPath("$[0].peer").value("ben_test"));
        send("ben_test","connections","{\"peer\":\"cam_test\",\"action\":\"invite\",\"priority\":4}").andExpect(status().isForbidden());
        send("cam_test","connections","{\"peer\":\"ben_test\",\"action\":\"invite\",\"priority\":4}").andExpect(status().isOk());
        send("ben_test","network","{}").andExpect(jsonPath("$.connections[0].priority").doesNotExist());
        send("ben_test","connections","{\"peer\":\"cam_test\",\"action\":\"accept\"}").andExpect(status().isOk());
        hiring("cam_test","sources","{}").andExpect(jsonPath("$.items[0].priority").value(4));
    }

    @Test void priorityDuringAcceptanceAndAfterwards() throws Exception {
        for(String key:new String[]{"cam_test","ben_test"})
            db.update("INSERT INTO sample_profile(username,display_name) VALUES (?,?)",key,key);
        db.update("INSERT INTO demo_hr_membership VALUES ('cam_test',1)");
        send("ben_test","connections","{\"peer\":\"cam_test\",\"action\":\"invite\"}").andExpect(status().isOk());
        String accept="{\"peer\":\"ben_test\",\"action\":\"accept\",\"priority\":5}";
        send("cam_test","connections",accept).andExpect(status().isOk());
        send("cam_test","network","{}").andExpect(jsonPath("$.connections[0].priority").value(5));
        send("ben_test","network","{}").andExpect(jsonPath("$.connections[0].priority").doesNotExist());
        send("ben_test","connections",accept.replace("ben_test","cam_test").replace("accept","priority")).andExpect(status().isForbidden());
        send("cam_test","connections",accept.replace("accept","priority").replace("5","2")).andExpect(status().isOk());
        send("cam_test","network","{}").andExpect(jsonPath("$.connections[0].priority").value(2));
        hiring("cam_test","sources","{\"priority\":2}").andExpect(jsonPath("$.items[0].peer").value("ben_test"));
        hiring("cam_test","sources","{\"priority\":5}").andExpect(jsonPath("$.items").isEmpty());
        hiring("cam_test","sources","{\"priority\":6}").andExpect(status().isBadRequest());
        send("ben_test","hr/sources","{}").andExpect(status().isForbidden());
    }

    @Test void expiredOrRevokedInvitationCannotConnect() throws Exception {
        for(String key:new String[]{"alice_test","ben_test"})
            db.update("INSERT INTO sample_profile(username,display_name) VALUES (?,?)",key,key);
        for(boolean expire:new boolean[]{true,false}) {
            String token=send("alice_test","invitations","{\"action\":\"create\",\"company\":1,\"title\":\"QA\"}")
                .andExpect(status().isOk()).andReturn().getResponse().getContentAsString();
            long id=db.queryForObject("SELECT MAX(id) FROM referrer_invite WHERE owner_name='alice_test'",Long.class);
            if(expire) db.update("UPDATE referrer_invite SET expires_ms=0 WHERE id=?",id);
            else send("alice_test","invitations","{\"action\":\"cancel\",\"id\":"+id+"}").andExpect(status().isOk());
            send("ben_test","invitations","{\"action\":\"claim\",\"token\":\""+token+"\"}").andExpect(status().isConflict());
            send("ben_test","network","{}").andExpect(jsonPath("$.connections").isEmpty());
        }
    }

    @Test void singleUseInviteNeedsConfirmation() throws Exception {
        for(String key:new String[]{"alice_test","ben_test","eve_test"})
            db.update("INSERT INTO sample_profile(username,display_name) VALUES (?,?)",key,key);
        String token=send("alice_test","invitations","{\"action\":\"create\",\"company\":1,\"title\":\"QA\"}")
            .andExpect(status().isOk()).andReturn().getResponse().getContentAsString();
        String claim="{\"action\":\"claim\",\"token\":\""+token+"\"}";
        String preview=claim.replace("claim","preview");
        send("ben_test","invitations",preview).andExpect(jsonPath("$.length()").value(3))
            .andExpect(jsonPath("$.name").value("alice_test")).andExpect(jsonPath("$.company").isString())
            .andExpect(jsonPath("$.role").value("QA"));
        send("alice_test","invitations",preview).andExpect(status().isConflict());
        send("ben_test","invitations",claim).andExpect(status().isOk());
        send("eve_test","invitations",preview).andExpect(status().isConflict());
        send("eve_test","invitations",claim).andExpect(status().isConflict());
        send("ben_test","network","{}").andExpect(jsonPath("$.cases").isEmpty()).andExpect(jsonPath("$.invitations").isEmpty());
        long id=db.queryForObject("SELECT MAX(id) FROM referrer_invite WHERE owner_name='alice_test'",Long.class);
        String payload="{\"invitation\":"+id+",\"referrer\":\"ben_test\",\"company\":1,\"title\":\"QA\",\"share\":true}";
        send("alice_test","referrals",payload).andExpect(status().isForbidden());
        send("alice_test","connections","{\"peer\":\"ben_test\",\"action\":\"accept\"}").andExpect(status().isOk());
        send("alice_test","referrals",payload).andExpect(status().isOk());
        send("ben_test","network","{}").andExpect(jsonPath("$.cases[0].title").value("QA"));
        send("alice_test","network","{}").andExpect(jsonPath("$.invitations").isEmpty());
    }
}
