package com.referralnetwork.identity;

import java.security.Principal;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import org.springframework.http.HttpStatus;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

@RestController
@RequestMapping("/api/me/profile")
class ProfileController {
    record Profile(@NotBlank @Size(max = 60) String name,
                   @NotNull @Size(max = 100) String headline,
                   @NotNull @Size(max = 160) String skills,
                   @NotNull @Size(max = 400) String summary) {}

    private final JdbcClient db;

    ProfileController(JdbcClient db) {
        this.db = db;
    }

    @GetMapping
    Profile read(Principal owner) {
        return db.sql("""
                SELECT display_name, headline, skills, summary FROM sample_profile
                WHERE username = ?
                """).param(owner.getName())
                .query((rs, i) -> new Profile(rs.getString(1), rs.getString(2), rs.getString(3), rs.getString(4)))
                .optional().orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND));
    }

    @PutMapping
    @Transactional
    Profile save(Principal owner, @Valid @RequestBody Profile profile) {
        db.sql("""
                UPDATE sample_profile SET display_name = ?, headline = ?, skills = ?, summary = ?
                WHERE username = ?
                """).params(profile.name().strip(), profile.headline().strip(), profile.skills().strip(),
                        profile.summary().strip(), owner.getName()).update();
        return read(owner);
    }
}
