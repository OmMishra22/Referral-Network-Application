package com.referralnetwork.identity;

import jakarta.validation.Validator;
import jakarta.validation.constraints.*;
import java.nio.charset.StandardCharsets;
import org.springframework.context.annotation.Profile;
import org.springframework.dao.DuplicateKeyException;
import org.springframework.http.HttpStatus;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

@Profile("members")
@RestController
class Registration {
    record Credentials(String username, String password,
            @NotBlank @Size(max=60) String name, @NotBlank @Email @Size(max=254) String email,
            @Pattern(regexp="^$|[+]?[0-9][0-9 ()-]{6,18}") String mobile,
            @NotNull @Pattern(regexp="HR|Professional") String role, Long company) {
        @Override public String toString() { return "[redacted]"; }
    }

    private final JdbcClient db;
    private final PasswordEncoder encoder;

    private final Notices notices;
    private final Attempts attempts;
    private final Validator validator;

    Registration(JdbcClient db, PasswordEncoder encoder, Notices notices,Attempts attempts,Validator validator) {
        this.validator=validator;
        this.attempts=attempts;
        this.notices=notices;
        this.db = db;
        this.encoder = encoder;
    }

    @PostMapping("/api/register")
    @ResponseStatus(HttpStatus.CREATED)
    @Transactional
    Recovery register(@RequestBody Credentials input,jakarta.servlet.http.HttpServletRequest request) {
        if(!attempts.account(request,input.username())) throw new ResponseStatusException(HttpStatus.TOO_MANY_REQUESTS);
        if(!validator.validate(input).isEmpty()) throw new ResponseStatusException(HttpStatus.BAD_REQUEST);
        String name = input.username();
        String password = input.password();
        if (("HR".equals(input.role()) && (input.company()==null || input.company()<1 || input.company()>2))
                || name == null || !name.matches("[a-z][a-z0-9_]{2,31}") || name.equals("professional")
                || invalid(password)) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST);
        }
        Recovery recovery=new Recovery(java.util.UUID.randomUUID().toString());
        try {
            db.sql("INSERT INTO member_account (username,password_hash,recovery_hash) VALUES (?,?,?)")
                    .params(name,encoder.encode(password),encoder.encode(recovery.code)).update();
            db.sql("INSERT INTO sample_profile (username, display_name) VALUES (?, ?)")
                    .params(name, input.name().strip()).update();
            db.sql("INSERT INTO career_profile(username,email,mobile,requested_company) VALUES (?,?,?,?)")
                    .param(name).param(input.email()).param(input.mobile()==null ? "" : input.mobile())
                    .param("HR".equals(input.role()) ? input.company() : null).update();
            notices.add(name,Notices.Kind.WELCOME,null);
            return recovery;
        } catch (DuplicateKeyException taken) {
            throw new ResponseStatusException(HttpStatus.CONFLICT);
        }
    }

    record Recovery(String code) {
        @Override public String toString() { return "[redacted]"; }
    }
    record Reset(String username,String password,String code) {
        @Override public String toString() { return "[redacted]"; }
    }

    private static boolean invalid(String password) {
        return password==null || password.isBlank() || password.indexOf(0)>=0
            || password.codePointCount(0,password.length())<15 || password.getBytes(StandardCharsets.UTF_8).length>72;
    }

    @PostMapping("/api/recover")
    @Transactional
    Recovery recover(@RequestBody Reset input,jakarta.servlet.http.HttpServletRequest request) {
        if(!attempts.account(request,input.username())) throw new ResponseStatusException(HttpStatus.TOO_MANY_REQUESTS);
        if (invalid(input.password) || input.username==null || !input.username.matches("[a-z][a-z0-9_]{2,31}")
                || input.code==null || !input.code.matches("[a-f0-9-]{36}"))
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST);
        String hash=db.sql("SELECT recovery_hash FROM member_account WHERE username=? FOR UPDATE")
                .param(input.username).query(String.class).optional().orElse(null);
        if (hash==null || !encoder.matches(input.code,hash)) throw new ResponseStatusException(HttpStatus.BAD_REQUEST);
        Recovery next=new Recovery(java.util.UUID.randomUUID().toString());
        db.sql("""
            UPDATE member_account SET password_hash=?,recovery_hash=?,credential_version=credential_version+1
            WHERE username=?
            """).params(encoder.encode(input.password),encoder.encode(next.code),input.username).update();
        return next;
    }

    @PostMapping("/api/me/recovery")
    @Transactional
    Recovery replace(java.security.Principal actor,@RequestBody Reset input,jakarta.servlet.http.HttpServletRequest request) {
        if(!attempts.account(request,actor.getName())) throw new ResponseStatusException(HttpStatus.TOO_MANY_REQUESTS);
        String hash=db.sql("SELECT password_hash FROM member_account WHERE username=? FOR UPDATE")
            .param(actor.getName()).query(String.class).optional().orElse(null);
        if (hash==null || invalid(input.password) || !encoder.matches(input.password,hash))
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST);
        Recovery next=new Recovery(java.util.UUID.randomUUID().toString());
        db.sql("UPDATE member_account SET recovery_hash=? WHERE username=?")
            .params(encoder.encode(next.code),actor.getName()).update();
        return next;
    }
}
