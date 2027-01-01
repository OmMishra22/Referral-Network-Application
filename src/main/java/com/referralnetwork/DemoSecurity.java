package com.referralnetwork;

import org.springframework.context.annotation.Profile;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.security.crypto.password.PasswordEncoder;
import com.referralnetwork.identity.GoogleAccounts;
import com.referralnetwork.identity.Staff;
import org.springframework.beans.factory.ObjectProvider;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.http.HttpMethod;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.core.userdetails.User;
import org.springframework.security.crypto.factory.PasswordEncoderFactories;
import org.springframework.security.provisioning.InMemoryUserDetailsManager;
import org.springframework.security.web.SecurityFilterChain;

@Configuration
class DemoSecurity {
    private static final class Member extends User {
        final long version;
        Member(String name,String password,long version,String authority) {
            super(name,password,java.util.List.of(new org.springframework.security.core.authority.SimpleGrantedAuthority(authority)));
            this.version=version;
        }
    }

    @Bean
    PasswordEncoder passwords() {
        return PasswordEncoderFactories.createDelegatingPasswordEncoder();
    }

    @Bean
    @Profile("members")
    UserDetailsService memberAccounts(JdbcClient db,Staff staff) {
        return username -> {
            if (username.startsWith("admin.")) return staff.load(username);
            if (!username.matches("[a-z][a-z0-9_]{2,31}")) throw new UsernameNotFoundException("Unknown account");
            return db.sql("""
                SELECT m.password_hash,m.credential_version,h.company_id FROM member_account m
                LEFT JOIN demo_hr_membership h ON h.username=m.username WHERE m.username=?
                """).param(username).query((rs,i) -> new Member(username,rs.getString(1),rs.getLong(2),
                    rs.getObject(3)==null ? "ROLE_PROFESSIONAL" : "ROLE_HR")).optional()
                    .orElseThrow(() -> new UsernameNotFoundException("Unknown account"));
        };
    }

    @Bean
    @Profile("!members")
    InMemoryUserDetailsManager sampleAccounts(@Value("${DEMO_HR_PASSWORD}") String hr,
                                              @Value("${DEMO_PROFESSIONAL_PASSWORD}") String professional) {
        if (hr.isBlank() || professional.isBlank() || hr.equals(professional)) {
            throw new IllegalArgumentException("Provide two distinct demo passwords");
        }
        var encoder = PasswordEncoderFactories.createDelegatingPasswordEncoder();
        return new InMemoryUserDetailsManager(
                User.withUsername("hr").password(encoder.encode(hr)).roles("HR").build(),
                User.withUsername("professional").password(encoder.encode(professional)).roles("PROFESSIONAL").build());
    }

    @Bean
    SecurityFilterChain demo(HttpSecurity http, JdbcClient db, ObjectProvider<GoogleAccounts> identities, ObjectProvider<com.referralnetwork.identity.Attempts> attempts,
                             @Value("${PILOT_PUBLIC_ORIGIN:}") String origin, org.springframework.core.env.Environment environment) throws Exception {
        attempts.ifAvailable(a->http.addFilterBefore(a.filter(),org.springframework.security.web.authentication.UsernamePasswordAuthenticationFilter.class));
        GoogleAccounts google = identities.getIfAvailable();
        boolean judge = environment.matchesProfiles("members & judge & !hosted");
        if (google != null && !judge) {
            http.oauth2Login(oauth -> oauth.loginPage("/login")
                .authorizationEndpoint(endpoint -> endpoint.baseUri("/api/authorize"))
                .redirectionEndpoint(endpoint -> endpoint.baseUri("/api/google/callback"))
                .userInfoEndpoint(info -> info.oidcUserService(request -> {
                    var token = request.getIdToken();
                    return google.principal(google.resolve(token.getSubject(), token.getEmailVerified()), token);
                }))
                .successHandler((req, res, actor) -> res.sendRedirect(origin + "/"))
                .failureHandler((req, res, error) -> res.sendRedirect(origin + "/login?google=failed")));
        }
        // Reset revokes all older sessions, including sessions on a different server.
        http.addFilterBefore((request,response,chain) -> {
            var auth=org.springframework.security.core.context.SecurityContextHolder.getContext().getAuthentication();
            Object principal=auth==null ? null : auth.getPrincipal();
            boolean expired=principal instanceof Member member &&
                    db.sql("SELECT credential_version FROM member_account WHERE username=?")
                    .param(member.getUsername()).query(Long.class).optional().orElse(-1L)!=member.version;
            if (principal instanceof Staff.Admin admin) {
                expired=db.sql("SELECT credential_version FROM pilot_admin WHERE username=? AND enabled")
                    .param(admin.getUsername()).query(Long.class).optional().orElse(-1L)!=admin.version;
            }
            if (expired) {
                var req=(jakarta.servlet.http.HttpServletRequest)request;
                if (req.getSession(false)!=null) req.getSession(false).invalidate();
                org.springframework.security.core.context.SecurityContextHolder.clearContext();
                ((HttpServletResponse)response).setStatus(401);
                return;
            }
            chain.doFilter(request,response);
        },org.springframework.security.web.access.intercept.AuthorizationFilter.class);
        if (!judge) http.formLogin(login -> login.loginPage("/login").loginProcessingUrl("/api/login")
                .successHandler((req,res,actor) -> res.setStatus(204))
                .failureHandler((req,res,error) -> res.setStatus(401)));
        return http.authorizeHttpRequests(auth -> {
                    if (judge) auth.requestMatchers(HttpMethod.POST,"/api/judge/login").permitAll()
                        .requestMatchers("/api/register","/api/recover","/api/login").denyAll();
                    auth
                        .requestMatchers(HttpMethod.GET, "/", "/login", "/index.html", "/assets/**",
                                "/health", "/api/session").permitAll()
                        .requestMatchers(HttpMethod.POST, "/api/register", "/api/recover").permitAll()
                        .requestMatchers("/api/invitations","/api/referrals/outcomes").hasRole("PROFESSIONAL")
                        .requestMatchers("/api/hr/report","/api/hr/sources","/api/hr/queue","/api/hr/priority","/api/hr/follow-up").hasRole("HR")
                        .requestMatchers("/api/admin/request").hasAuthority("REVIEW_HR")
                        .requestMatchers("/api/admin/account").hasAuthority("MANAGE_ADMINS")
                        .requestMatchers("/api/admin/overview","/api/admin/password").hasRole("ADMIN")
                        .requestMatchers("/api/notifications","/api/notifications/read","/api/me/recovery", "/api/me/resume", "/api/me/career", "/api/connections", "/api/network", "/api/referrals", "/api/referrals/act","/api/referrals/history").hasAnyRole("PROFESSIONAL","HR")
                        .requestMatchers("/error").permitAll()
                        .requestMatchers("/api/me/profile", "/api/me/completions", "/api/me/email", "/api/me/email/confirm").hasAnyRole("PROFESSIONAL","HR")
                        .requestMatchers("/companies/*/roles", "/api/companies/*/roles").hasRole("HR")
                        .anyRequest().denyAll(); })
                .requestCache(cache -> cache.disable())
                .exceptionHandling(errors -> errors.authenticationEntryPoint((request, response, error) -> {
                    if (request.getRequestURI().startsWith("/companies/")) {
                        response.sendRedirect("/login");
                    } else {
                        response.setStatus(HttpServletResponse.SC_UNAUTHORIZED);
                    }
                }))
                .logout(logout -> logout.logoutUrl("/api/logout")
                        .logoutSuccessHandler((req, res, actor) -> res.setStatus(HttpServletResponse.SC_NO_CONTENT)))
                .build();
    }
}
