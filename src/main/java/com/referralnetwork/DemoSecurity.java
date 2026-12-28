package com.referralnetwork;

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
    SecurityFilterChain demo(HttpSecurity http) throws Exception {
        return http.authorizeHttpRequests(auth -> auth
                        .requestMatchers(HttpMethod.GET, "/", "/login", "/index.html", "/assets/**",
                                "/health", "/api/session").permitAll()
                        .requestMatchers("/error").permitAll()
                        .requestMatchers("/api/me/profile", "/api/me/completions").authenticated()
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
