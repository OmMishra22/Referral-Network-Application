package com.referralnetwork;

import java.io.IOException;
import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Profile;
import org.springframework.core.Ordered;
import org.springframework.core.annotation.Order;
import org.springframework.core.env.Environment;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;

@Component
@Profile("hosted")
@Order(Ordered.HIGHEST_PRECEDENCE)
class PilotGate extends OncePerRequestFilter {
    private final byte[] expected;

    PilotGate(@Value("${PILOT_PROXY_KEY}") String key, Environment environment) {
        if (!environment.matchesProfiles("members") || key.isBlank() || key.length() < 32)
            throw new IllegalArgumentException("Hosted pilot requires members and a proxy key");
        expected = key.getBytes(StandardCharsets.UTF_8);
    }

    @Override
    protected void doFilterInternal(HttpServletRequest request, HttpServletResponse response, FilterChain chain)
            throws IOException, ServletException {
        String supplied = request.getHeader("X-Pilot-Key");
        if ("/health".equals(request.getRequestURI()) || supplied != null &&
                MessageDigest.isEqual(expected, supplied.getBytes(StandardCharsets.UTF_8))) {
            chain.doFilter(request, response);
        } else {
            response.sendError(403);
        }
    }
}
