package com.referralnetwork.identity;

import java.nio.charset.StandardCharsets;
import java.security.Principal;
import com.referralnetwork.network.Stages;
import java.util.Base64;
import java.util.UUID;
import org.springframework.context.annotation.Profile;
import org.springframework.http.*;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

@Profile("members")
@RestController
@RequestMapping("/api/me/resume")
class Resumes {
    private final JdbcTemplate db;

    private final PdfScanner scanner;
    Resumes(JdbcTemplate db, PdfScanner scanner) { this.db=db; this.scanner=scanner; }

    record Upload(String data) {
        @Override public String toString() { return "[redacted]"; }
    }

    // Only synthetic PDFs for the pilot. Header/trailer checks cannot replace malware scanning.
    @PostMapping
    void upload(Principal owner,@RequestBody Upload input) {
        if (input.data==null || input.data.length()>2796204)
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST);
        byte[] pdf;
        try { pdf=Base64.getDecoder().decode(input.data); }
        catch (IllegalArgumentException e) { throw new ResponseStatusException(HttpStatus.BAD_REQUEST); }
        if (pdf.length<14 || pdf.length>2097152
                || !new String(pdf,0,5,StandardCharsets.US_ASCII).equals("%PDF-")
                || !new String(pdf,Math.max(0,pdf.length-32),Math.min(32,pdf.length),StandardCharsets.US_ASCII)
                    .stripTrailing().endsWith("%%EOF"))
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST);
        scanner.scan(pdf);
        db.update("""
            INSERT INTO member_resume(username,revision,document) VALUES (?,?,?) AS incoming
            ON DUPLICATE KEY UPDATE revision=incoming.revision, document=incoming.document
            """,owner.getName(),UUID.randomUUID().toString(),pdf);
    }

    @GetMapping
    ResponseEntity<byte[]> download(Principal actor,@RequestParam(required=false) Long referral) {
        String me=actor.getName();
        var rows=referral==null ?
            db.queryForList("SELECT document FROM member_resume WHERE username=?",byte[].class,me) :
            db.queryForList("""
                SELECT d.document FROM referral_resume d JOIN referral_case r ON r.id=d.referral_id
                WHERE d.referral_id=? AND r.withdrawn_at IS NULL AND (r.candidate=? OR
                  (r.stage IN %s AND r.career_snapshot IS NOT NULL AND (r.deadline IS NULL OR r.deadline>?)
                    AND (r.referrer=? OR (r.second_referrer=? AND r.second_shared_at IS NOT NULL))) OR
                  (r.recipient=? AND r.delivered_at IS NOT NULL AND EXISTS
                    (SELECT 1 FROM demo_hr_membership h WHERE h.username=r.recipient AND h.company_id=r.company_id)))
                """.formatted(Stages.ACTIVE_SQL),byte[].class,referral,me,System.currentTimeMillis(),me,me,me);
        if (rows.isEmpty()) throw new ResponseStatusException(HttpStatus.NOT_FOUND);
        scanner.scan(rows.getFirst());
        return ResponseEntity.ok().contentType(MediaType.APPLICATION_OCTET_STREAM)
            .cacheControl(CacheControl.noStore()).header("Content-Disposition","attachment; filename=resume.pdf")
            .body(rows.getFirst());
    }
}
