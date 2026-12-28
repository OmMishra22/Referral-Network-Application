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
@Transactional
class RegistrationIT {
    @Autowired MockMvc mvc;
    @Autowired JdbcTemplate db;

    @Test void signupAndLogin() throws Exception {
        String password = java.util.UUID.randomUUID().toString();
        String request = "{\"username\":\"trial_member\",\"password\":\"" + password + "\",\"role\":\"HR\"}";
        mvc.perform(post("/api/register").contentType("application/json").content(request))
            .andExpect(status().isForbidden());
        mvc.perform(post("/api/register").with(csrf()).contentType("application/json").content(request))
            .andExpect(status().isCreated());
        String hash = db.queryForObject("SELECT password_hash FROM member_account WHERE username='trial_member'", String.class);
        assertTrue(hash.startsWith("{bcrypt}"));
        assertFalse(hash.contains(password));
        var login = mvc.perform(post("/api/login").with(csrf()).param("username","trial_member").param("password",password))
            .andExpect(status().isNoContent()).andReturn();
        var session = (org.springframework.mock.web.MockHttpSession)login.getRequest().getSession(false);
        mvc.perform(get("/api/me/profile").session(session)).andExpect(jsonPath("$.name").value("trial_member"));
        mvc.perform(get("/api/companies/1/roles").session(session)).andExpect(status().isForbidden());
        mvc.perform(post("/api/register").with(csrf()).contentType("application/json").content(request))
            .andExpect(status().isConflict());
    }

    @Test void rejectsInvalidRegistration() throws Exception {
        for (String name : new String[]{"hr","professional","UpperCase","bad name"}) {
            mvc.perform(post("/api/register").with(csrf()).contentType("application/json")
                .content("{\"username\":\"" + name + "\",\"password\":\"" + java.util.UUID.randomUUID() + "\"}"))
                .andExpect(status().isBadRequest());
        }
        mvc.perform(post("/api/register").with(csrf()).contentType("application/json")
            .content("{\"username\":\"valid_user\",\"password\":\"short\"}")).andExpect(status().isBadRequest());
    }
}
