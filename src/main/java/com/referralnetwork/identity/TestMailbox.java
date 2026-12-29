package com.referralnetwork.identity;

import java.security.Principal;
import java.security.SecureRandom;
import java.util.Locale;
import java.util.regex.Pattern;

import org.springframework.context.annotation.Profile;
import org.springframework.http.HttpStatus;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

// Fictional addresses and codes only. Never use this to authorize access or recovery.
@Profile("members")
@RestController
@RequestMapping("/api/me/email")
class TestMailbox {
    private final JdbcClient db;
    private final SecureRandom random = new SecureRandom();
    private static final Pattern ADDRESS = Pattern.compile("[a-zA-Z0-9._+-]{1,64}@example[.]test");

    private final Notices notices;
    TestMailbox(JdbcClient db,Notices notices) { this.db=db; this.notices=notices; }

    record Message(String address, String testCode, boolean verified,boolean mailpit,boolean pending) {}
    record Request(String address, String code) {}

    @GetMapping
    Message read(Principal owner) {
        return db.sql("""
            SELECT address, IF(expires_ms > ? AND attempts < 5, sample_code, NULL), verified
            FROM test_mailbox WHERE username = ?
            """).params(System.currentTimeMillis(), owner.getName())
            .query((rs, i) -> new Message(rs.getString(1), notices.enabled() ? null : rs.getString(2), rs.getBoolean(3),notices.enabled(),rs.getString(2)!=null))
            .optional().orElse(new Message(null,null,false,notices.enabled(),false));
    }

    @PostMapping
    @Transactional
    Message issue(Principal owner, @RequestBody Request request) {
        if (request.address() == null || !ADDRESS.matcher(request.address()).matches())
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST);
        String code = String.format(Locale.ROOT, "%08d", random.nextInt(100000000));
        db.sql("""
            INSERT INTO test_mailbox (username,address,sample_code,expires_ms) VALUES (?,?,?,?) AS incoming
            ON DUPLICATE KEY UPDATE address=incoming.address, sample_code=incoming.sample_code,
              expires_ms=incoming.expires_ms, attempts=0, verified=false
            """).params(owner.getName(), request.address(), code, System.currentTimeMillis() + 600000).update();
        if (notices.enabled()) {
            db.sql("DELETE FROM member_notice WHERE username=? AND kind='VERIFY'").param(owner.getName()).update();
            notices.add(owner.getName(),Notices.Kind.VERIFY,null);
        }
        return read(owner);
    }

    @PostMapping("/confirm")
    @Transactional(noRollbackFor = ResponseStatusException.class)
    Message confirm(Principal owner, @RequestBody Request request) {
        if (request.code() == null || !request.code().matches("[0-9]{8}"))
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST);
        int updated = db.sql("""
            UPDATE test_mailbox SET attempts=attempts+1, verified=(sample_code=?),
              sample_code=IF(verified OR attempts >= 5, NULL, sample_code)
            WHERE username=? AND sample_code IS NOT NULL AND attempts < 5 AND expires_ms > ?
            """).params(request.code(), owner.getName(), System.currentTimeMillis()).update();
        if (updated != 1 || !read(owner).verified()) throw new ResponseStatusException(HttpStatus.BAD_REQUEST);
        return read(owner);
    }
}
