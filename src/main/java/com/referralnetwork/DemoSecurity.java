package com.referralnetwork;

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
                        .requestMatchers("/health", "/error", "/demo.css").permitAll()
                        .requestMatchers("/companies/*/roles").hasRole("HR")
                        .requestMatchers("/").authenticated()
                        .anyRequest().denyAll())
                .formLogin(login -> login.loginPage("/login").defaultSuccessUrl("/", true).permitAll())
                .logout(logout -> logout.permitAll())
                .build();
    }
}
