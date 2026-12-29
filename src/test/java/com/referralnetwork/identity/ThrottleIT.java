package com.referralnetwork.identity;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.transaction.annotation.Transactional;
import static org.junit.jupiter.api.Assertions.*;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@SpringBootTest
@ActiveProfiles("members")
@AutoConfigureMockMvc
class ThrottleIT {
    @Autowired MockMvc mvc;
    @Autowired JdbcTemplate db;
    @org.junit.jupiter.api.BeforeEach void resetSource(){ db.update("DELETE FROM auth_window WHERE bucket=UNHEX(SHA2('source:192.0.2.33',256))"); }
    @Test void sourceLimitCoversDifferentNamesAndExpires() throws Exception {
        db.update("INSERT INTO auth_window VALUES (UNHEX(SHA2('source:192.0.2.33',256)),60,?)",System.currentTimeMillis()+60000);
        for(int expected:new int[]{429,400}) {
            mvc.perform(post("/api/recover").with(csrf()).with(r->{r.setRemoteAddr("192.0.2.33");return r;})
                .contentType("application/json").content("{}")).andExpect(status().is(expected));
            db.update("UPDATE auth_window SET expires_ms=0 WHERE bucket=UNHEX(SHA2('source:192.0.2.33',256))");
        }
    }
    @Test void failedAttemptsLockAccountsTemporarily() throws Exception {
        for(String path:new String[]{"login","recover","register","member"}) {
            String name=path.equals("login")?"admin.locktest":"lock_test";
            String route=path.equals("member")?"login":path;
            for(int i=0;i<6;i++) {
                var req=post("/api/"+route).with(csrf()).with(r->{r.setRemoteAddr("192.0.2.33");return r;});
                if(route.equals("login")) req.param("username",name).param("password","wrong");
                else req.contentType("application/json").content("{\"name\":\"Trial\",\"email\":\"test@example.test\",\"role\":\"Professional\",\"username\":\""+name+"\",\"password\":\"bad\"}");
                var result=mvc.perform(req);
                result.andExpect(status().is(i==5?429:route.equals("login")?401:400));
            }
            db.update("UPDATE auth_window SET expires_ms=0 WHERE bucket=UNHEX(SHA2(?,256))",route+":"+name);
        }
    }
}
