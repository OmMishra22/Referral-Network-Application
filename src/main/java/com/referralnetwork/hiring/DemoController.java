package com.referralnetwork.hiring;

import java.util.List;

import com.referralnetwork.activity.Completions;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import org.springframework.http.HttpStatus;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.web.csrf.CsrfToken;
import org.springframework.stereotype.Controller;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;

@Controller
class DemoController {
    record SessionInfo(String persona, String csrf, long companyId, boolean members, boolean google, boolean judge) {}
    record RoleList(String company, List<String> titles) {}
    record NewRole(@NotBlank @Size(max = 100) String title) {}

    @org.springframework.beans.factory.annotation.Autowired
    private org.springframework.core.env.Environment environment;

    private final JdbcClient db;
    private final Completions completions;
    private final JobRoles roles;

    DemoController(JdbcClient db, JobRoles roles, Completions completions) {
        this.db = db;
        this.completions = completions;
        this.roles = roles;
    }

    @GetMapping({"/", "/login"})
    String home() {
        return "forward:/index.html";
    }

    @GetMapping("/companies/{companyId}/roles")
    String companyPage(@PathVariable long companyId, Authentication actor) {
        checkAccess(actor, companyId);
        return home();
    }

    @GetMapping("/api/session")
    @ResponseBody
    SessionInfo session(Authentication actor, CsrfToken token) {
        String persona = actor == null ? null :
            actor.getAuthorities().contains(new SimpleGrantedAuthority("ROLE_ADMIN")) ? "admin" :
            isHr(actor) ? "hr" : "professional";
        long company = "hr".equals(persona) ? db.sql("SELECT company_id FROM demo_hr_membership WHERE username=?")
                .param(actor.getName()).query(Long.class).optional().orElse(0L) : 0;
        return new SessionInfo(persona, token.getToken(), company, environment.matchesProfiles("members"), environment.matchesProfiles("members & google"), environment.matchesProfiles("members & judge & !hosted"));
    }

    @GetMapping("/health")
    @ResponseBody
    String health() {
        db.sql("SELECT 1").query(Integer.class).single();
        return "UP";
    }

    @GetMapping("/api/companies/{companyId}/roles")
    @ResponseBody
    @Transactional(readOnly = true)
    RoleList listing(@PathVariable long companyId, Authentication actor) {
        checkAccess(actor, companyId);
        return latestRoles(companyId);
    }

    @PostMapping("/api/companies/{companyId}/roles")
    @ResponseBody
    @ResponseStatus(HttpStatus.CREATED)
    @Transactional
    RoleList post(@PathVariable long companyId, Authentication actor, @Valid @RequestBody NewRole role) {
        checkAccess(actor, companyId);
        roles.save(new JobRole(companyId, role.title().strip()));
        completions.record(actor, Completions.Task.POST);
        return latestRoles(companyId);
    }

    private RoleList latestRoles(long companyId) {
        String company = db.sql("SELECT name FROM company WHERE id = ?")
                .param(companyId).query(String.class).single();
        return new RoleList(company, roles.findTop10ByCompanyIdOrderByIdDesc(companyId)
                .stream().map(JobRole::title).toList());
    }

    private void checkAccess(Authentication actor, long companyId) {
        Long membership = db.sql("SELECT company_id FROM demo_hr_membership WHERE username = ?")
                .param(actor.getName()).query(Long.class).optional().orElse(null);
        if (!RolePostingPolicy.permits(isHr(actor), membership, companyId)) {
            throw new AccessDeniedException("Company access denied");
        }
    }

    private boolean isHr(Authentication actor) {
        return actor.getAuthorities().contains(new SimpleGrantedAuthority("ROLE_HR"));
    }
}
