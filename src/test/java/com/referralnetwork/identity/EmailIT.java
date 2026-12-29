package com.referralnetwork.identity;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.transaction.annotation.Transactional;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@SpringBootTest
@ActiveProfiles("members")
@AutoConfigureMockMvc
@Transactional
class EmailIT {
    @Autowired MockMvc mvc;
    @Autowired JdbcTemplate db;

    @Test void mailboxIsPrivateAndCodeIsSingleUse() throws Exception {
        mvc.perform(get("/api/me/email")).andExpect(status().isUnauthorized());
        mvc.perform(post("/api/me/email").with(user("tester").roles("PROFESSIONAL")).with(csrf()).contentType("application/json")
                .content("{\"address\":\"trial@example.test\"}")).andExpect(status().isOk());
        mvc.perform(get("/api/me/email").with(user("other").roles("PROFESSIONAL"))).andExpect(jsonPath("$.testCode").doesNotExist());
        String code = mvc.perform(get("/api/me/email").with(user("tester").roles("PROFESSIONAL")))
                .andExpect(jsonPath("$.testCode").isString()).andReturn().getResponse().getContentAsString()
                .replaceAll(".*\"testCode\":\"([0-9]+)\".*", "$1");
        String body = "{\"code\":\"" + code + "\"}";
        mvc.perform(post("/api/me/email/confirm").with(user("tester").roles("PROFESSIONAL")).with(csrf())
                .contentType("application/json").content(body)).andExpect(jsonPath("$.verified").value(true));
        mvc.perform(post("/api/me/email/confirm").with(user("tester").roles("PROFESSIONAL")).with(csrf())
                .contentType("application/json").content(body)).andExpect(status().isBadRequest());
    }

    @Test void expiredCodeCannotVerify() throws Exception {
        mvc.perform(post("/api/me/email").with(user("expired").roles("PROFESSIONAL")).with(csrf()).contentType("application/json")
                .content("{\"address\":\"expired@example.test\"}")).andExpect(status().isOk());
        db.update("UPDATE test_mailbox SET expires_ms=0 WHERE username='expired'");
        mvc.perform(get("/api/me/email").with(user("expired").roles("PROFESSIONAL"))).andExpect(jsonPath("$.testCode").doesNotExist());
        mvc.perform(post("/api/me/email/confirm").with(user("expired").roles("PROFESSIONAL")).with(csrf())
                .contentType("application/json").content("{\"code\":\"00000000\"}")).andExpect(status().isBadRequest());
    }
}
