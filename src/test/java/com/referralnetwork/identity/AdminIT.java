package com.referralnetwork.identity;

import java.util.UUID;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.mock.web.MockHttpSession;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.*;
import org.springframework.transaction.annotation.Transactional;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@SpringBootTest
@ActiveProfiles("members")
@AutoConfigureMockMvc
@Transactional
class AdminIT {
    @Autowired MockMvc mvc;
    @Autowired JdbcTemplate db;
    @Autowired PasswordEncoder encoder;

    MockHttpSession login(String name,String password) throws Exception {
        var result=mvc.perform(post("/api/login").with(csrf()).param("username",name).param("password",password))
            .andExpect(status().isNoContent()).andReturn();
        return (MockHttpSession)result.getRequest().getSession(false);
    }

    ResultActions send(MockHttpSession session,String path,String json) throws Exception {
        return mvc.perform(post("/api/admin/"+path).with(csrf()).session(session)
            .contentType("application/json").content(json));
    }

    @Test void scopedAdminsAndLastManager() throws Exception {
        String pass=UUID.randomUUID().toString();
        db.update("""
            INSERT INTO pilot_admin(username,password_hash,manage_admins,review_hr,view_audit)
            VALUES ('admin.test',?,true,true,true)
            """,encoder.encode(pass));
        var manager=login("admin.test",pass);
        mvc.perform(get("/api/session").session(manager)).andExpect(jsonPath("$.persona").value("admin"));
        for (String path : new String[]{"network","me/profile","me/resume","notifications","companies/1/roles"})
            mvc.perform(get("/api/"+path).session(manager)).andExpect(status().isForbidden());
        for (String role : new String[]{"HR","PROFESSIONAL"})
            mvc.perform(get("/api/admin/overview").with(user("member").roles(role))).andExpect(status().isForbidden());
        send(manager,"account","""
            {"username":"admin.test","action":"disable","version":1}
            """).andExpect(status().isConflict());
        String temp=UUID.randomUUID().toString();
        send(manager,"account","""
            {"username":"admin.reviewer","action":"create","password":"%s","review":true}
            """.formatted(temp)).andExpect(status().isOk());
        var first=login("admin.reviewer",temp);
        mvc.perform(get("/api/admin/overview").session(first)).andExpect(jsonPath("$.rotate").value(true))
            .andExpect(jsonPath("$.requests").isEmpty());
        String next=UUID.randomUUID().toString();
        send(first,"password","""
            {"current":"%s","password":"%s"}
            """.formatted(temp,next)).andExpect(status().isOk());
        mvc.perform(get("/api/admin/overview").session(first)).andExpect(status().isUnauthorized());
        var reviewer=login("admin.reviewer",next);
        send(reviewer,"account","{}").andExpect(status().isForbidden());
        db.update("INSERT INTO sample_profile(username,display_name) VALUES ('hr_test','Tester')");
        db.update("INSERT INTO career_profile(username,requested_company) VALUES ('hr_test',2)");
        mvc.perform(get("/api/admin/overview").session(reviewer))
            .andExpect(jsonPath("$.requests[0].email").doesNotExist())
            .andExpect(jsonPath("$.accounts").isEmpty()).andExpect(jsonPath("$.audit").isEmpty());
        String approval="""
            {"username":"hr_test","company":2,"version":1,"action":"approve"}
            """;
        send(reviewer,"request",approval.replace("2","1")).andExpect(status().isConflict());
        send(reviewer,"request",approval).andExpect(status().isOk());
        send(reviewer,"request",approval).andExpect(status().isConflict());
        mvc.perform(get("/api/notifications").with(user("hr_test").roles("PROFESSIONAL"))).andExpect(jsonPath("$.unread").value(1));
        mvc.perform(get("/api/notifications").with(user("unrelated").roles("PROFESSIONAL"))).andExpect(jsonPath("$.unread").value(0));
        long id=db.queryForObject("SELECT MAX(id) FROM member_notice WHERE username='hr_test'",Long.class);
        for (String who:new String[]{"unrelated","hr_test"}) {
            mvc.perform(post("/api/notifications/read").with(csrf()).with(user(who).roles("PROFESSIONAL")).contentType("application/json")
                .content("{\"id\":"+id+"}")).andExpect(status().isOk());
            mvc.perform(get("/api/notifications").with(user("hr_test").roles("PROFESSIONAL")))
                .andExpect(jsonPath("$.unread").value(who.equals("unrelated") ? 1 : 0));
        }
        send(manager,"account","""
            {"username":"admin.reviewer","action":"disable","version":2}
            """).andExpect(status().isOk());
        mvc.perform(get("/api/admin/overview").session(reviewer)).andExpect(status().isUnauthorized());
    }

    @Test void auditOnlyAndReassignedGrants() throws Exception {
        String pass=UUID.randomUUID().toString();
        db.update("""
            INSERT INTO pilot_admin(username,password_hash,manage_admins,review_hr,view_audit)
            VALUES ('admin.primary',?,true,true,true),('admin.observer',?,false,false,true)
            """,encoder.encode(pass),encoder.encode(pass));
        var manager=login("admin.primary",pass);
        var observer=login("admin.observer",pass);
        db.update("INSERT INTO sample_profile(username,display_name) VALUES ('hr_trial','Tester')");
        db.update("INSERT INTO career_profile(username,requested_company) VALUES ('hr_trial',2)");
        String decline="""
            {"username":"hr_trial","company":2,"version":1,"action":"decline"}
            """;
        send(observer,"request",decline).andExpect(status().isForbidden());
        send(manager,"account","""
            {"username":"admin.observer","version":1,"action":"edit","review":true}
            """).andExpect(status().isOk());
        mvc.perform(get("/api/admin/overview").session(observer)).andExpect(status().isUnauthorized());
        var reviewer=login("admin.observer",pass);
        send(reviewer,"request",decline).andExpect(status().isOk());
        org.junit.jupiter.api.Assertions.assertEquals(0,db.queryForObject(
            "SELECT COUNT(*) FROM demo_hr_membership WHERE username='hr_trial'",Integer.class));
        mvc.perform(get("/api/admin/overview").session(manager))
            .andExpect(jsonPath("$.audit[0].operation").value("Declined HR"));
    }
}
