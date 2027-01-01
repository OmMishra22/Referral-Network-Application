package com.referralnetwork.identity;

import org.springframework.boot.availability.ApplicationAvailability;
import org.springframework.boot.availability.ReadinessState;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import java.util.Set;
import org.springframework.context.annotation.Profile;
import org.springframework.http.HttpStatus;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.web.context.HttpSessionSecurityContextRepository;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

@RestController
@Profile("members & judge & !hosted")
class JudgeLogin {
    private static final Set<String> ACCOUNTS = Set.of("judge_candidate","judge_first","judge_second","judge_hr");
    private final UserDetailsService accounts;

    private final ApplicationAvailability availability;

    JudgeLogin(UserDetailsService accounts, ApplicationAvailability availability) {
        this.accounts = accounts;
        this.availability = availability;
    }

    record Selection(String account) {}

    @PostMapping("/api/judge/login")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    void select(@RequestBody Selection selection, HttpServletRequest request, HttpServletResponse response) {
        if (availability.getReadinessState() != ReadinessState.ACCEPTING_TRAFFIC)
            throw new ResponseStatusException(HttpStatus.SERVICE_UNAVAILABLE);
        if (selection.account()==null || !ACCOUNTS.contains(selection.account()))
            throw new ResponseStatusException(HttpStatus.FORBIDDEN);
        var member = accounts.loadUserByUsername(selection.account());
        var authentication = UsernamePasswordAuthenticationToken.authenticated(member,null,member.getAuthorities());
        authentication.eraseCredentials();
        var old = request.getSession(false);
        if (old != null) old.invalidate();
        var context = SecurityContextHolder.createEmptyContext();
        context.setAuthentication(authentication);
        SecurityContextHolder.setContext(context);
        new HttpSessionSecurityContextRepository().saveContext(context,request,response);
    }
}
