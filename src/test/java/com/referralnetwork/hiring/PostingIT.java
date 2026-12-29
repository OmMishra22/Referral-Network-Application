package com.referralnetwork.hiring;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.http.MediaType;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.request.MockHttpServletRequestBuilder;
import org.springframework.transaction.annotation.Transactional;

import static org.hamcrest.Matchers.containsString;
import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@SpringBootTest
@AutoConfigureMockMvc
@Transactional
class PostingIT {
    private static final String ROLES = "/api/companies/1/roles";
    @Autowired MockMvc mvc;
    @Autowired JdbcTemplate db;

    private long count() {
        return db.queryForObject("select count(*) from job_role", Long.class);
    }

    private MockHttpServletRequestBuilder create(String url) {
        return post(url).contentType(MediaType.APPLICATION_JSON).content("{\"title\":\" Java & SQL \"}");
    }

    @Test
    void servesBuiltReactAppForSignInAndAuthorizedDeepLinks() throws Exception {
        mvc.perform(get("/login")).andExpect(forwardedUrl("/index.html"));
        mvc.perform(get("/companies/1/roles").with(user("hr").roles("HR")))
            .andExpect(forwardedUrl("/index.html"));
        mvc.perform(get("/index.html")).andExpect(status().isOk())
            .andExpect(content().string(containsString("/assets/")));
    }

    @Test
    void authorizedPostReturnsUpdatedListAndPersistsTheTrimmedTitle() throws Exception {
        long before = count();
        mvc.perform(create(ROLES).with(user("hr").roles("HR")).with(csrf().asHeader()))
            .andExpect(status().isCreated())
            .andExpect(jsonPath("$.titles[0]").value("Java & SQL"));
        assertEquals(before + 1, count());
        mvc.perform(get(ROLES).with(user("hr").roles("HR")))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.company").value("Maple Studio"))
            .andExpect(jsonPath("$.titles[0]").value("Java & SQL"));
    }

    @Test
    void accessChecksProtectReadsAndWrites() throws Exception {
        long before = count();
        mvc.perform(get(ROLES)).andExpect(status().isUnauthorized());
        mvc.perform(get("/companies/1/roles")).andExpect(redirectedUrl("/login"));
        for (String path : new String[]{"/companies/2/roles", "/api/companies/2/roles"}) {
            mvc.perform(get(path).with(user("hr").roles("HR"))).andExpect(status().isForbidden());
        }
        mvc.perform(create("/api/companies/2/roles").with(user("hr").roles("HR")).with(csrf()))
            .andExpect(status().isForbidden());
        mvc.perform(create(ROLES).with(user("professional").roles("PROFESSIONAL")).with(csrf()))
            .andExpect(status().isForbidden());
        mvc.perform(get(ROLES).with(user("other").roles("HR"))).andExpect(status().isForbidden());
        mvc.perform(create(ROLES).with(user("hr").roles("HR"))).andExpect(status().isForbidden());
        assertEquals(before, count());
    }

    @Test
    void rejectsBlankAndOversizedTitles() throws Exception {
        long before = count();
        for (String invalid : new String[]{"  ", "x".repeat(101)}) {
            mvc.perform(post(ROLES).contentType(MediaType.APPLICATION_JSON)
                    .content("{\"title\":\"" + invalid + "\"}").with(user("hr").roles("HR")).with(csrf()))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.error").value("Invalid input"));
        }
        assertEquals(before, count());
    }

    @Test
    void sessionSuppliesCsrfAndOnlyAuthenticatedUsersHaveAPersona() throws Exception {
        mvc.perform(get("/api/session"))
            .andExpect(status().isOk()).andExpect(jsonPath("$.csrf").isNotEmpty())
            .andExpect(jsonPath("$.persona").doesNotExist());
        mvc.perform(get("/api/session").with(user("professional").roles("PROFESSIONAL")))
            .andExpect(jsonPath("$.persona").value("professional"));
        mvc.perform(post("/api/login")).andExpect(status().isForbidden());
        mvc.perform(post("/api/login").with(csrf()).param("username", "unknown"))
            .andExpect(status().isUnauthorized());
        mvc.perform(post("/api/logout").with(user("hr").roles("HR"))).andExpect(status().isForbidden());
    }
}
