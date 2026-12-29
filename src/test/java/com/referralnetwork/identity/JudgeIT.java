package com.referralnetwork.identity;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.test.context.ActiveProfiles;
import static org.junit.jupiter.api.Assertions.*;

@SpringBootTest
@ActiveProfiles("members")
class JudgeIT {
    @Autowired JdbcTemplate db;
    @Autowired PasswordEncoder encoder;

    @Test void neverSeedTheNormalPilot() {
        assertThrows(IllegalStateException.class, () ->
            new JudgeAccounts(db,encoder,java.util.UUID.randomUUID().toString()).run(null));
        assertEquals(0,db.queryForObject("SELECT COUNT(*) FROM member_account WHERE username='judge_candidate'",Integer.class));
    }
}
