package com.referralnetwork.identity;

import java.nio.charset.StandardCharsets;
import java.util.*;
import org.springframework.boot.ApplicationRunner;
import org.springframework.boot.ApplicationArguments;
import org.springframework.context.annotation.Profile;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.userdetails.User;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

@Service
@Profile("members")
public class Staff implements ApplicationRunner {
    private final JdbcTemplate db;
    private final PasswordEncoder encoder;
    private final String bootstrap;

    public Staff(JdbcTemplate db,PasswordEncoder encoder,@Value("${PILOT_ADMIN_PASSWORD:}") String bootstrap) {
        this.db=db;
        this.encoder=encoder;
        this.bootstrap=bootstrap;
    }

    public static class Admin extends User {
        public final long version;
        public Admin(String username,String hash,long version,List<SimpleGrantedAuthority> grants) {
            super(username,hash,grants);
            this.version=version;
        }
    }

    public Admin load(String name) {
        if (!name.matches("admin[.][a-z][a-z0-9_]{1,25}")) throw new UsernameNotFoundException("Unknown account");
        return db.query("""
            SELECT password_hash,credential_version,review_hr,manage_admins,view_audit,must_rotate
            FROM pilot_admin WHERE username=? AND enabled
            """,(rs,i) -> {
                var grants=new ArrayList<SimpleGrantedAuthority>();
                grants.add(new SimpleGrantedAuthority("ROLE_ADMIN"));
                if (rs.getBoolean("must_rotate")) grants.add(new SimpleGrantedAuthority("CHANGE_PASSWORD"));
                else {
                    if (rs.getBoolean("review_hr")) grants.add(new SimpleGrantedAuthority("REVIEW_HR"));
                    if (rs.getBoolean("manage_admins")) grants.add(new SimpleGrantedAuthority("MANAGE_ADMINS"));
                    if (rs.getBoolean("view_audit")) grants.add(new SimpleGrantedAuthority("VIEW_AUDIT"));
                }
                return new Admin(name,rs.getString(1),rs.getLong(2),grants);
            },name).stream().findFirst().orElseThrow(()->new UsernameNotFoundException("Unknown account"));
    }

    static boolean valid(String password) {
        return password!=null && !password.isBlank() && password.indexOf(0)<0
            && password.codePointCount(0,password.length())>=15 && password.getBytes(StandardCharsets.UTF_8).length<=72;
    }

    @Override
    @Transactional
    public void run(ApplicationArguments args) {
        if (bootstrap.isEmpty() || db.queryForObject("SELECT COUNT(*) FROM pilot_admin",Integer.class)>0) return;
        if (!valid(bootstrap)) throw new IllegalStateException("Admin password requires 15 characters to 72 UTF-8 bytes");
        db.update("""
            INSERT INTO pilot_admin(username,password_hash,review_hr,manage_admins,view_audit)
            VALUES ('admin.owner',?,true,true,true) ON DUPLICATE KEY UPDATE username=username
            """,encoder.encode(bootstrap));
        log("admin.owner","Bootstrap","admin.owner",null);
    }

    void log(String actor,String operation,String target,Long company) {
        db.update("INSERT INTO admin_audit(actor,operation,target_name,company_id,occurred_ms) VALUES (?,?,?,?,?)",
            actor,operation,target,company,System.currentTimeMillis());
    }

    // Serialize changes to the manager set and recheck the caller after waiting for the lock.
    void lock(Authentication actor) {
        var rows=db.queryForList("SELECT username FROM pilot_admin ORDER BY username FOR UPDATE",String.class);
        if (!(actor.getPrincipal() instanceof Admin admin) || !rows.contains(actor.getName()) ||
                db.queryForObject("SELECT COUNT(*) FROM pilot_admin WHERE username=? AND enabled AND credential_version=?",
                    Integer.class,actor.getName(),admin.version)!=1)
            throw new ResponseStatusException(HttpStatus.FORBIDDEN);
    }
}
