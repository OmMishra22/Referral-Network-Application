package com.referralnetwork.identity;

import java.security.Principal;

import com.referralnetwork.activity.Completions;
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
    private final Completions completions;

    ProfileController(JdbcClient db, Completions completions) {
        this.db = db;
        this.completions = completions;
    }

    @GetMapping
    Profile read(Principal owner) {
        return load(owner, false);
    }

    private Profile load(Principal owner, boolean lock) {
        return db.sql("""
                SELECT display_name, headline, skills, summary FROM sample_profile
                WHERE username = ?
                """ + (lock ? " FOR UPDATE" : "")).param(owner.getName())
                .query((rs, i) -> new Profile(rs.getString(1), rs.getString(2), rs.getString(3), rs.getString(4)))
                .optional().orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND));
    }

    @PutMapping
    @Transactional
    Profile save(Principal owner, @Valid @RequestBody Profile profile) {
        Profile updated = new Profile(profile.name().strip(), profile.headline().strip(),
                profile.skills().strip(), profile.summary().strip());
        if (load(owner, true).equals(updated)) return updated;
        db.sql("""
                UPDATE sample_profile SET display_name = ?, headline = ?, skills = ?, summary = ?
                WHERE username = ?
                """).params(updated.name(), updated.headline(), updated.skills(), updated.summary(), owner.getName()).update();
        completions.record(owner, Completions.Task.PROFILE);
        return updated;
    }
}
