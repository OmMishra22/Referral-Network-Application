package com.referralnetwork.identity;

import java.util.UUID;
import java.util.Set;
import org.springframework.context.annotation.Profile;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.oauth2.core.OAuth2AuthenticationException;
import org.springframework.security.oauth2.core.oidc.OidcIdToken;
import org.springframework.security.oauth2.core.oidc.user.DefaultOidcUser;
import org.springframework.security.oauth2.core.oidc.user.OidcUser;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@Profile("members & google")
public class GoogleAccounts {
    private final JdbcClient db;
    public GoogleAccounts(JdbcClient db) { this.db = db; }

    @Transactional
    public String resolve(String subject, Boolean verified) {
        if (!Boolean.TRUE.equals(verified) || subject == null || subject.isBlank())
            throw new OAuth2AuthenticationException("unverified_identity");
        db.sql("""
            INSERT INTO google_identity (subject,profile_key) VALUES (?,?)
            ON DUPLICATE KEY UPDATE subject=subject
            """).params(subject, "g-" + UUID.randomUUID()).update();
        String key = db.sql("SELECT profile_key FROM google_identity WHERE subject=?")
                .param(subject).query(String.class).single();
        db.sql("""
            INSERT INTO sample_profile (username, display_name) VALUES (?, 'Professional')
            ON DUPLICATE KEY UPDATE username=username
            """).param(key).update();
        return key;
    }

    public OidcUser principal(String key, OidcIdToken token) {
        boolean hr = db.sql("SELECT 1 FROM demo_hr_membership WHERE username=?").param(key)
            .query(Integer.class).optional().isPresent();
        return new DefaultOidcUser(Set.of(new SimpleGrantedAuthority(hr ? "ROLE_HR" : "ROLE_PROFESSIONAL")), token) {
            @Override public String getName() { return key; }
        };
    }
}
