package com.referralnetwork.identity;

import java.util.*;
import org.springframework.context.annotation.Profile;
import org.springframework.dao.DuplicateKeyException;
import org.springframework.http.HttpStatus;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

@Profile("members")
@RestController
@RequestMapping("/api/admin")
class Administration {
    private final Staff staff;
    private final JdbcTemplate db;
    private final PasswordEncoder encoder;
    private final Notices notices;

    Administration(Staff staff,JdbcTemplate db,PasswordEncoder encoder,Notices notices) {
        this.staff=staff;
        this.db=db;
        this.encoder=encoder;
        this.notices=notices;
    }

    private static boolean has(Authentication actor,String grant) {
        return actor.getAuthorities().contains(new SimpleGrantedAuthority(grant));
    }

    private static void require(boolean ok,HttpStatus status) {
        if (!ok) throw new ResponseStatusException(status);
    }

    @GetMapping("/overview")
    Map<String,Object> overview(Authentication actor,@RequestParam(defaultValue="0") int page) {
        require(page>=0 && page<100000,HttpStatus.BAD_REQUEST);
        boolean review=has(actor,"REVIEW_HR"),manage=has(actor,"MANAGE_ADMINS"),audit=has(actor,"VIEW_AUDIT");
        return Map.of("username",actor.getName(),"review",review,"manage",manage,"viewAudit",audit,
            "rotate",has(actor,"CHANGE_PASSWORD"),
            "pending",!review ? 0 : db.queryForObject("""
                SELECT COUNT(*) FROM career_profile r WHERE r.requested_company IS NOT NULL
                AND NOT EXISTS (SELECT 1 FROM demo_hr_membership m WHERE m.username=r.username)
                """,Integer.class),
            "requests",!review ? List.of() : db.queryForList("""
                SELECT p.username,p.display_name AS name,c.name AS company,c.id AS companyId,r.request_version AS version
                FROM career_profile r JOIN sample_profile p ON p.username=r.username
                JOIN company c ON c.id=r.requested_company
                WHERE NOT EXISTS (SELECT 1 FROM demo_hr_membership m WHERE m.username=r.username)
                ORDER BY p.username LIMIT 25 OFFSET ?
                """,page*25),
            "accounts",!manage ? List.of() : db.queryForList("""
                SELECT username,review_hr AS review,manage_admins AS manage,view_audit AS audit,enabled,
                    must_rotate AS rotate,credential_version AS version
                FROM pilot_admin ORDER BY username LIMIT 25 OFFSET ?
                """,page*25),
            "audit",!audit ? List.of() : db.queryForList("""
                SELECT a.id,a.actor,a.operation,a.target_name AS target,a.occurred_ms AS occurred,c.name AS company
                FROM admin_audit a LEFT JOIN company c ON c.id=a.company_id ORDER BY a.id DESC LIMIT 25 OFFSET ?
                """,page*25));
    }

    record Decision(String username,long company,long version,String action) {}

    @PostMapping("/request")
    @Transactional
    void decide(Authentication actor,@RequestBody Decision input) {
        staff.lock(actor);
        boolean approve="approve".equals(input.action);
        require(approve || "decline".equals(input.action),HttpStatus.BAD_REQUEST);
        require(input.username!=null && input.username.matches("[a-z][a-z0-9_-]{2,49}"),HttpStatus.BAD_REQUEST);
        int changed=db.update("""
            UPDATE career_profile SET requested_company=NULL,request_version=request_version+1
            WHERE username=? AND requested_company=? AND request_version=?
            AND NOT EXISTS(SELECT 1 FROM demo_hr_membership WHERE username=?)
            """,input.username,input.company,input.version,input.username);
        require(changed==1,HttpStatus.CONFLICT);
        if (approve) db.update("INSERT INTO demo_hr_membership(username,company_id) VALUES (?,?)",input.username,input.company);
        staff.log(actor.getName(),approve ? "Approved HR" : "Declined HR",input.username,input.company);
        notices.add(input.username,approve ? Notices.Kind.HR_APPROVED : Notices.Kind.HR_DECLINED,null);
    }

    record Change(String username,String action,Long version,String password,Boolean review,Boolean manage,Boolean audit) {
        @Override public String toString() { return "[redacted]"; }
    }

    @PostMapping("/account")
    @Transactional
    void account(Authentication actor,@RequestBody Change input) {
        String target=input.username;
        require(target!=null && target.matches("admin[.][a-z][a-z0-9_]{1,25}"),HttpStatus.BAD_REQUEST);
        require(!target.equals(actor.getName()),HttpStatus.CONFLICT);
        staff.lock(actor);
        boolean review=Boolean.TRUE.equals(input.review),manage=Boolean.TRUE.equals(input.manage),audit=Boolean.TRUE.equals(input.audit);
        String summary="";
        switch (String.valueOf(input.action)) {
            case "create","edit" -> {
                require(review || manage || audit,HttpStatus.BAD_REQUEST);
                summary=(review ? " HR":"")+(manage ? " management":"")+(audit ? " audit":"");
                if ("create".equals(input.action)) {
                    require(Staff.valid(input.password),HttpStatus.BAD_REQUEST);
                    try {
                        db.update("""
                            INSERT INTO pilot_admin(username,password_hash,review_hr,manage_admins,view_audit,must_rotate)
                            VALUES (?,?,?,?,?,true)
                            """,target,encoder.encode(input.password),review,manage,audit);
                    } catch (DuplicateKeyException e) {throw new ResponseStatusException(HttpStatus.CONFLICT);}
                } else {
                    require(db.update("""
                        UPDATE pilot_admin SET review_hr=?,manage_admins=?,view_audit=?,credential_version=credential_version+1
                        WHERE username=? AND credential_version=?
                        """,review,manage,audit,target,input.version)==1,HttpStatus.CONFLICT);
                }
            }
            case "enable","disable" -> {
                boolean enable="enable".equals(input.action);
                require(db.update("""
                    UPDATE pilot_admin SET enabled=?,credential_version=credential_version+1
                    WHERE username=? AND enabled<>? AND credential_version=?
                    """,enable,target,enable,input.version)==1,HttpStatus.CONFLICT);
            }
            default -> throw new ResponseStatusException(HttpStatus.BAD_REQUEST);
        }
        require(db.queryForObject("""
            SELECT COUNT(*) FROM pilot_admin WHERE enabled AND manage_admins AND NOT must_rotate
            """,Integer.class)>0,HttpStatus.CONFLICT);
        staff.log(actor.getName(),input.action+summary,target,null);
    }

    record Password(String current,String password) {
        @Override public String toString() {return "[redacted]";}
    }

    @PostMapping("/password")
    @Transactional
    void password(Authentication actor,@RequestBody Password input) {
        staff.lock(actor);
        String hash=db.queryForObject("SELECT password_hash FROM pilot_admin WHERE username=?",String.class,actor.getName());
        require(Staff.valid(input.password) && Staff.valid(input.current) && encoder.matches(input.current,hash)
            && !encoder.matches(input.password,hash),HttpStatus.BAD_REQUEST);
        db.update("""
            UPDATE pilot_admin SET password_hash=?,must_rotate=false,credential_version=credential_version+1
            WHERE username=?
            """,encoder.encode(input.password),actor.getName());
        staff.log(actor.getName(),"Changed password",actor.getName(),null);
    }
}
