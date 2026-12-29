package com.referralnetwork.identity;

import jakarta.servlet.*;
import jakarta.servlet.http.*;
import java.io.IOException;
import java.util.Locale;
import java.util.Set;
import org.springframework.context.annotation.Profile;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.scheduling.annotation.*;
import org.springframework.stereotype.Component;
import org.springframework.transaction.*;
import org.springframework.transaction.support.TransactionTemplate;
import org.springframework.web.filter.OncePerRequestFilter;

@Component
@Profile("members")
@EnableScheduling
public class Attempts {
    private final JdbcTemplate db;
    private final TransactionTemplate tx;
    private static final long WINDOW=900000L;
    private static final String KEY=Attempts.class.getName();
    private static final Set<String> PATHS=Set.of("/api/login","/api/register","/api/recover","/api/me/recovery");
    public Attempts(JdbcTemplate db,PlatformTransactionManager manager) {
        this.db=db;
        tx=new TransactionTemplate(manager);
        tx.setPropagationBehavior(TransactionDefinition.PROPAGATION_REQUIRES_NEW);
    }

    // Reserve before credential checks, even when the enclosing request rolls back.
    private boolean reserve(String key,int max) {
        return Boolean.TRUE.equals(tx.execute(status->{
            long now=System.currentTimeMillis();
            db.update("""
                INSERT INTO auth_window(bucket,attempts,expires_ms) VALUES(UNHEX(SHA2(?,256)),0,?)
                ON DUPLICATE KEY UPDATE attempts=attempts
                """,key,now+WINDOW);
            return db.update("""
                UPDATE auth_window SET attempts=IF(expires_ms<=?,1,attempts+1),
                  expires_ms=IF(expires_ms<=? OR attempts=?, ?, expires_ms)
                WHERE bucket=UNHEX(SHA2(?,256)) AND (expires_ms<=? OR attempts<?)
                """,now,now,max,now+WINDOW,key,now,max)==1;
        }));
    }

    boolean account(HttpServletRequest request,String name) {
        if(name==null || name.isBlank()) return true;
        name=name.trim();
        if(name.length()>100)return false;
        String key=request.getRequestURI().substring(5)+":"+name.strip().toLowerCase(Locale.ROOT);
        if(!reserve(key,5))return false;
        request.setAttribute(KEY,key);
        return true;
    }

    public OncePerRequestFilter filter() {
        return new OncePerRequestFilter() {
            @Override protected void doFilterInternal(HttpServletRequest req,HttpServletResponse res,FilterChain chain)
                    throws IOException,ServletException {
                String path=req.getRequestURI();
                if (!"POST".equals(req.getMethod()) || !PATHS.contains(path)) {
                    chain.doFilter(req,res);
                    return;
                }
                if (!reserve("source:"+req.getRemoteAddr(),60) ||
                        (path.equals("/api/login") && !account(req,req.getParameter("username")))) {
                    res.setStatus(429);
                    res.setHeader("Retry-After","900");
                    return;
                }
                chain.doFilter(req,res);
                Object key=req.getAttribute(KEY);
                if (key!=null && res.getStatus()/100==2)
                    tx.executeWithoutResult(s->db.update("DELETE FROM auth_window WHERE bucket=UNHEX(SHA2(?,256))",key));
            }
        };
    }

    @Scheduled(fixedDelay=900000)
    public void expire() {
        long now=System.currentTimeMillis();
        db.update("DELETE FROM auth_window WHERE expires_ms<=?",now);
        db.update("DELETE FROM referrer_invite WHERE expires_ms<=?",now);
    }
}
