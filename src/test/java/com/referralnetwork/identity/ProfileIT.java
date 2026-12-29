package com.referralnetwork.identity;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.request.MockHttpServletRequestBuilder;
import org.springframework.transaction.annotation.Transactional;

import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@SpringBootTest
@AutoConfigureMockMvc
@Transactional
class ProfileIT {
    @Autowired MockMvc mvc;

    private MockHttpServletRequestBuilder save(String name) {
        return put("/api/me/profile").contentType(MediaType.APPLICATION_JSON)
            .content("""
                {"name":"%s","headline":"Demo engineer","skills":"Java, React",
                 "summary":"Built a sample product.","username":"hr"}
                """.formatted(name));
    }

    @Test
    void ownerComesFromSessionEvenWhenClientSuppliesADifferentOwner() throws Exception {
        mvc.perform(save("Sample HR").with(user("hr").roles("HR")).with(csrf()))
            .andExpect(status().isOk());
        mvc.perform(save("  Sample Pro  ").with(user("professional").roles("PROFESSIONAL")).with(csrf().asHeader()))
            .andExpect(status().isOk()).andExpect(jsonPath("$.name").value("Sample Pro"));
        mvc.perform(get("/api/me/profile?username=hr").with(user("professional").roles("PROFESSIONAL")))
            .andExpect(jsonPath("$.name").value("Sample Pro"))
            .andExpect(jsonPath("$.skills").value("Java, React"))
            .andExpect(jsonPath("$.username").doesNotExist());
        mvc.perform(get("/api/me/profile").with(user("hr").roles("HR")))
            .andExpect(jsonPath("$.name").value("Sample HR"));
        mvc.perform(get("/api/me/profile/hr").with(user("professional").roles("PROFESSIONAL")))
            .andExpect(status().isForbidden());
    }

    @Test
    void requireLoginCsrfAndValidFields() throws Exception {
        mvc.perform(get("/api/me/profile")).andExpect(status().isUnauthorized());
        mvc.perform(save("Demo").with(csrf())).andExpect(status().isUnauthorized());
        mvc.perform(save("Demo").with(user("hr").roles("HR"))).andExpect(status().isForbidden());
        for (String invalid : new String[]{"  ", "x".repeat(61)}) {
            mvc.perform(save(invalid).with(user("hr").roles("HR")).with(csrf())).andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.error").value("Invalid input"));
        }
    }
}
