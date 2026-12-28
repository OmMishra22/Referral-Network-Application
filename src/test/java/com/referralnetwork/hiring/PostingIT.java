package com.referralnetwork.hiring;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.transaction.annotation.Transactional;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@SpringBootTest
@AutoConfigureMockMvc
@Transactional
class PostingIT {
    @Autowired MockMvc mvc;
    @Autowired JdbcTemplate db;

    private long count() {
        return db.queryForObject("select count(*) from job_role", Long.class);
    }

    @Test
    void authorizedPostRedirectsAndEscapesTheTitle() throws Exception {
        long before = count();
        mvc.perform(post("/companies/1/roles").param("title", "Java & SQL")
                .with(user("hr").roles("HR")).with(csrf()))
            .andExpect(redirectedUrl("/companies/1/roles"));
        assertEquals(before + 1, count());
        mvc.perform(get("/companies/1/roles").with(user("hr").roles("HR")))
            .andExpect(status().isOk())
            .andExpect(content().string(org.hamcrest.Matchers.containsString("Java &amp; SQL")));
    }

    @Test
    void accessChecksProtectReadsAndWrites() throws Exception {
        long before = count();
        mvc.perform(get("/companies/1/roles")).andExpect(redirectedUrl("/login"));
        mvc.perform(get("/companies/2/roles").with(user("hr").roles("HR")))
            .andExpect(status().isForbidden());
        mvc.perform(post("/companies/2/roles").param("title", "Java")
                .with(user("hr").roles("HR")).with(csrf())).andExpect(status().isForbidden());
        mvc.perform(post("/companies/1/roles").param("title", "Java")
                .with(user("professional").roles("PROFESSIONAL")).with(csrf()))
            .andExpect(status().isForbidden());
        mvc.perform(post("/companies/1/roles").param("title", "Java")
                .with(user("hr").roles("HR"))).andExpect(status().isForbidden());
        mvc.perform(post("/companies/1/roles").param("title", "  ")
                .with(user("hr").roles("HR")).with(csrf())).andExpect(status().isBadRequest());
        assertEquals(before, count());
    }
}
