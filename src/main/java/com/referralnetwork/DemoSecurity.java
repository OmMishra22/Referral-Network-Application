package com.referralnetwork;

import org.springframework.context.annotation.Profile;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.security.crypto.password.PasswordEncoder;
import com.referralnetwork.identity.GoogleAccounts;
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
    @Bean
    PasswordEncoder passwords() {
        return PasswordEncoderFactories.createDelegatingPasswordEncoder();
    }

    @Bean
    @Profile("members")
    UserDetailsService memberAccounts(JdbcClient db) {
        return username -> {
            if (!username.matches("[a-z][a-z0-9_]{2,31}")) throw new UsernameNotFoundException("Unknown account");
            return db.sql("SELECT password_hash FROM member_account WHERE username = ?")
                    .param(username).query(String.class).optional()
                    .map(hash -> User.withUsername(username).password(hash).roles("PROFESSIONAL").build())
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
    SecurityFilterChain demo(HttpSecurity http, ObjectProvider<GoogleAccounts> identities,
                             @Value("${PILOT_PUBLIC_ORIGIN:}") String origin) throws Exception {
        GoogleAccounts google = identities.getIfAvailable();
        if (google != null) {
            http.oauth2Login(oauth -> oauth.loginPage("/login")
                .authorizationEndpoint(endpoint -> endpoint.baseUri("/api/authorize"))
                .redirectionEndpoint(endpoint -> endpoint.baseUri("/api/google/callback"))
                .userInfoEndpoint(info -> info.oidcUserService(request -> {
                    var token = request.getIdToken();
                    return GoogleAccounts.principal(google.resolve(token.getSubject(), token.getEmailVerified()), token);
                }))
                .successHandler((req, res, actor) -> res.sendRedirect(origin + "/"))
                .failureHandler((req, res, error) -> res.sendRedirect(origin + "/login?google=failed")));
        }
        return http.authorizeHttpRequests(auth -> auth
                        .requestMatchers(HttpMethod.GET, "/", "/login", "/index.html", "/assets/**",
                                "/health", "/api/session").permitAll()
                        .requestMatchers(HttpMethod.POST, "/api/register").permitAll()
                        .requestMatchers("/error").permitAll()
                        .requestMatchers("/api/me/profile", "/api/me/completions", "/api/me/email", "/api/me/email/confirm").authenticated()
                        .requestMatchers("/companies/*/roles", "/api/companies/*/roles").hasRole("HR")
                        .anyRequest().denyAll())
                .requestCache(cache -> cache.disable())
                .exceptionHandling(errors -> errors.authenticationEntryPoint((request, response, error) -> {
                    if (request.getRequestURI().startsWith("/companies/")) {
                        response.sendRedirect("/login");
                    } else {
                        response.setStatus(HttpServletResponse.SC_UNAUTHORIZED);
                    }
                }))
                .formLogin(login -> login.loginPage("/login").loginProcessingUrl("/api/login")
                        .successHandler((req, res, actor) -> res.setStatus(HttpServletResponse.SC_NO_CONTENT))
                        .failureHandler((req, res, error) -> res.setStatus(HttpServletResponse.SC_UNAUTHORIZED)))
                .logout(logout -> logout.logoutUrl("/api/logout")
                        .logoutSuccessHandler((req, res, actor) -> res.setStatus(HttpServletResponse.SC_NO_CONTENT)))
                .build();
    }
}
