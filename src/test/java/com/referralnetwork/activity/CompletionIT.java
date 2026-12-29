package com.referralnetwork.activity;

import java.time.Duration;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.http.MediaType;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.transaction.annotation.Transactional;

import static org.hamcrest.Matchers.containsString;
import static org.hamcrest.Matchers.not;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@SpringBootTest
@AutoConfigureMockMvc
@Transactional
class CompletionIT {
    @Autowired MockMvc mvc;
    @Autowired JdbcTemplate db;
    private static final String URL = "/api/me/completions";

    @Test
    void onlySuccessfulActionsCountAndReportIsPrivate() throws Exception {
        long from = System.currentTimeMillis();
        mvc.perform(post("/api/companies/1/roles").contentType(MediaType.APPLICATION_JSON)
                .content("{\"title\":\"Private title\"}").with(user("hr").roles("HR")).with(csrf()))
            .andExpect(status().isCreated());
        mvc.perform(post("/api/companies/2/roles").contentType(MediaType.APPLICATION_JSON)
                .content("{\"title\":\"Denied title\"}").with(user("hr").roles("HR")).with(csrf()))
            .andExpect(status().isForbidden());
        for (int repeat = 0; repeat < 2; repeat++) {
            mvc.perform(put("/api/me/profile").contentType(MediaType.APPLICATION_JSON)
                    .content("""
                        {"name":"Demo","headline":"Private headline","summary":"","skills":""}
                        """).with(user("professional").roles("PROFESSIONAL")).with(csrf()))
                .andExpect(status().isOk());
        }
        String url = URL + "?from=" + from + "&until=" + (from + 60000);
        mvc.perform(get(url)).andExpect(status().isUnauthorized());
        mvc.perform(get(url).param("username", "professional").with(user("hr").roles("HR")))
            .andExpect(status().isOk()).andExpect(jsonPath("$.length()").value(1))
            .andExpect(jsonPath("$[0].type").value("Role posted"))
            .andExpect(jsonPath("$[0].count").value(1))
            .andExpect(content().string(not(containsString("Private"))));
        mvc.perform(get(url).with(user("professional").roles("PROFESSIONAL")))
            .andExpect(jsonPath("$.length()").value(1))
            .andExpect(jsonPath("$[0].type").value("Profile updated"))
            .andExpect(jsonPath("$[0].count").value(1))
            .andExpect(content().string(not(containsString("Private"))));
    }

    @Test
    void limitsRangeAndIncludesOnlyStartBoundary() throws Exception {
        for (long time : new long[]{999,1000,1999,2000}) {
            db.update("INSERT INTO task_completion (username, task_type, completed_ms) VALUES ('hr','Role posted',?)", time);
        }
        mvc.perform(get(URL + "?from=1000&until=2000").with(user("hr").roles("HR")))
            .andExpect(jsonPath("$[0].count").value(2));
        for (long until : new long[]{0, 1000, Duration.ofDays(65).toMillis()}) {
            mvc.perform(get(URL + "?from=1000&until=" + until).with(user("hr").roles("HR")))
                .andExpect(status().isBadRequest());
        }
    }
}
