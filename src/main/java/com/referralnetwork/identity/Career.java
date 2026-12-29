package com.referralnetwork.identity;

import java.security.Principal;
import java.util.Map;
import com.referralnetwork.activity.Completions;
import jakarta.validation.Valid;
import jakarta.validation.constraints.*;
import org.springframework.context.annotation.Profile;
import org.springframework.http.HttpStatus;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

@Profile("members")
@RestController
@RequestMapping("/api/me/career")
class Career {
    private final JdbcTemplate db;
    private final Completions completions;

    Career(JdbcTemplate db, Completions completions) {
        this.db=db;
        this.completions=completions;
    }

    record Details(@NotBlank @Email @Size(max=254) String email,
        @Pattern(regexp="^$|[+]?[0-9][0-9 ()-]{6,18}") String mobile,
        @Size(max=100) String location, @Size(max=800) String experience,
        @Size(max=500) String education, @Size(max=600) String projects,
        @Size(max=300) String certifications, @Size(max=300) String preferences,
        @Size(max=300) String portfolio, Long company) {}

    @GetMapping
    Map<String,Object> read(Principal actor) {
        return db.queryForMap("""
            SELECT p.username,c.email,c.mobile,c.requested_company AS company,c.location,c.experience,
                   c.education,c.projects,c.certifications,c.preferences,c.portfolio
            FROM sample_profile p LEFT JOIN career_profile c ON p.username=c.username
            WHERE p.username=?
            """,actor.getName());
    }

    @PostMapping
    @Transactional
    void save(Principal actor,@Valid @RequestBody Details input) {
        if (input.company!=null && input.company!=1 && input.company!=2)
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST);
        db.update("""
            INSERT INTO career_profile(username,email,mobile,location,experience,education,
                projects,certifications,preferences,portfolio,requested_company)
            VALUES (?,?,COALESCE(?,''),COALESCE(?,''),COALESCE(?,''),COALESCE(?,''),COALESCE(?,''),COALESCE(?,''),COALESCE(?,''),COALESCE(?,''),?)
            AS v ON DUPLICATE KEY UPDATE email=v.email,mobile=v.mobile,location=v.location,
                experience=v.experience,education=v.education,projects=v.projects,
                certifications=v.certifications,preferences=v.preferences,portfolio=v.portfolio,
                request_version=request_version+1, requested_company=v.requested_company
            """,actor.getName(),input.email,input.mobile,input.location,input.experience,
                input.education,input.projects,input.certifications,input.preferences,input.portfolio,input.company);
        completions.record(actor,Completions.Task.PROFILE);
    }
}
