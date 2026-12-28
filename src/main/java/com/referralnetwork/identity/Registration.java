package com.referralnetwork.identity;

import java.nio.charset.StandardCharsets;
import org.springframework.context.annotation.Profile;
import org.springframework.dao.DuplicateKeyException;
import org.springframework.http.HttpStatus;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

@Profile("members")
@RestController
class Registration {
    record Credentials(String username, String password) {
        @Override public String toString() { return "[redacted]"; }
    }

    private final JdbcClient db;
    private final PasswordEncoder encoder;

    Registration(JdbcClient db, PasswordEncoder encoder) {
        this.db = db;
        this.encoder = encoder;
    }

    @PostMapping("/api/register")
    @ResponseStatus(HttpStatus.CREATED)
    @Transactional
    void register(@RequestBody Credentials input) {
        String name = input.username();
        String password = input.password();
        if (name == null || !name.matches("[a-z][a-z0-9_]{2,31}") || name.equals("professional")
                || password == null || password.isBlank() || password.indexOf(0) >= 0
                || password.codePointCount(0, password.length()) < 15
                || password.getBytes(StandardCharsets.UTF_8).length > 72) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST);
        }
        try {
            db.sql("INSERT INTO member_account (username, password_hash) VALUES (?, ?)")
                    .params(name, encoder.encode(password)).update();
            db.sql("INSERT INTO sample_profile (username, display_name) VALUES (?, ?)")
                    .params(name, name).update();
        } catch (DuplicateKeyException taken) {
            throw new ResponseStatusException(HttpStatus.CONFLICT);
        }
    }
}
