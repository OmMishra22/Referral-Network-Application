package com.referralnetwork.hiring;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.stereotype.Controller;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.ui.Model;
import org.springframework.web.bind.annotation.*;

@Controller
class DemoController {
    private final JdbcClient db;
    private final JobRoles roles;

    DemoController(JdbcClient db, JobRoles roles) {
        this.db = db;
        this.roles = roles;
    }

    @GetMapping("/login")
    String login() {
        return "login";
    }

    @GetMapping("/health")
    @ResponseBody
    String health() {
        db.sql("SELECT 1").query(Integer.class).single();
        return "UP";
    }

    @GetMapping("/")
    String home(Authentication actor) {
        return isHr(actor) ? "redirect:/companies/1/roles" : "professional";
    }

    @GetMapping("/companies/{companyId}/roles")
    @Transactional(readOnly = true)
    String listing(@PathVariable long companyId, Authentication actor, Model model) {
        checkAccess(actor, companyId);
        model.addAttribute("company", db.sql("SELECT name FROM company WHERE id = ?")
                .param(companyId).query(String.class).single());
        model.addAttribute("titles", roles.findTop10ByCompanyIdOrderByIdDesc(companyId)
                .stream().map(JobRole::title).toList());
        return "roles";
    }

    @PostMapping("/companies/{companyId}/roles")
    @Transactional
    String post(@PathVariable long companyId, Authentication actor,
                @RequestParam @NotBlank @Size(max = 100) String title) {
        checkAccess(actor, companyId);
        roles.save(new JobRole(companyId, title.strip()));
        return "redirect:/companies/" + companyId + "/roles";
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
