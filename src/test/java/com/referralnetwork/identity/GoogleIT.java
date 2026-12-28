package com.referralnetwork.identity;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.transaction.annotation.Transactional;
import static org.junit.jupiter.api.Assertions.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@ActiveProfiles({"members","google"})
@SpringBootTest(properties={"GOOGLE_CLIENT_ID=local-test","GOOGLE_CLIENT_SECRET=local-test","PILOT_PUBLIC_ORIGIN=https://pilot.example"})
@AutoConfigureMockMvc
@Transactional
class GoogleIT {
    @Autowired MockMvc mvc;
    @Autowired GoogleAccounts accounts;

    @Test void bindsOnlyVerifiedSubjects() throws Exception {
        mvc.perform(get("/api/authorize/google")).andExpect(status().is3xxRedirection())
            .andExpect(header().string("Location",org.hamcrest.Matchers.startsWith("https://accounts.google.com/")));
        var one = accounts.resolve("first",true);
        assertEquals(one,accounts.resolve("first",true));
        assertNotEquals(one,accounts.resolve("second",true));
        assertThrows(RuntimeException.class,()->accounts.resolve("first",false));
    }
}
