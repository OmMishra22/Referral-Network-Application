package com.referralnetwork.network;

import jakarta.validation.Valid;
import jakarta.validation.constraints.*;
import java.security.Principal;
import java.util.Map;
import org.springframework.context.annotation.Profile;
import org.springframework.http.HttpStatus;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

@Profile("members")
@RestController
@RequestMapping("/api/hr")
class Recruitment {
    private final JdbcTemplate db;

    Recruitment(JdbcTemplate db) { this.db=db; }

    record Query(@Size(max=100) String search, String filter, Integer page,
                 @Positive Long start, @Positive Long end) {}
    record Priority(@Positive long id,@Min(1) @Max(5) int priority) {}
    record FollowUp(@Positive long id,@Positive @Max(253402300799999L) Long at) {}

    private static final String SCOPE = """
        WHERE r.recipient=? AND r.delivered_at IS NOT NULL AND r.withdrawn_at IS NULL
          AND r.stage IN %s AND EXISTS (SELECT 1 FROM demo_hr_membership h
            WHERE h.username=r.recipient AND h.company_id=r.company_id)
        """.formatted(Stages.REVIEW_SQL);

    @PostMapping("/queue")
    @Transactional(readOnly=true)
    Map<String,Object> queue(Principal actor,@Valid @RequestBody Query query) {
        String me=actor.getName();
        long now=System.currentTimeMillis();
        long start=query.start==null ? now-now%86400000L : query.start;
        long end=query.end==null ? start+86400000L : query.end;
        Referrals.require(start<=now && end>now && end-start<=93600000L,HttpStatus.BAD_REQUEST);
        String search=query.search==null ? "" : query.search.strip();
        String filter=switch(query.filter==null ? "all" : query.filter) {
            case "all" -> "";
            case "due" -> " AND follow_up_ms<"+end;
            case "today" -> " AND stage='interview' AND interview_ms>="+start+" AND interview_ms<"+end;
            case "held" -> " AND hold_until IS NOT NULL";
            case "delivered","screening","shortlisted","interview","offer" -> " AND stage='"+query.filter+"'";
            default -> throw new ResponseStatusException(HttpStatus.BAD_REQUEST);
        };
        String matching=SCOPE+" AND LOCATE(?,CONCAT_WS(' ',candidate_name,title,referrer,second_referrer))>0 ";
        var totals=db.queryForMap("""
            SELECT COUNT(*) AS total,COUNT(IF(follow_up_ms<?,1,NULL)) AS due,
              COUNT(IF(stage='interview' AND interview_ms>=? AND interview_ms<?,1,NULL)) AS today,
              COUNT(hold_until) AS held,COUNT(IF(stage='offer',1,NULL)) AS offers
            FROM referral_case r
            """+matching,end,start,end,me,search);
        // Join priority only for this authenticated HR owner. Sort before pagination.
        var items=db.queryForList(Referrals.CASE_FIELDS+"""
            ,COALESCE(second_referrer,referrer) AS finalReferrer,
             COALESCE(p.priority,3) AS priority,follow_up_ms AS followUp,delivered_at AS receivedAt
            FROM referral_case r LEFT JOIN hr_referrer_priority p
              ON p.owner_name=r.recipient AND p.source_username=COALESCE(r.second_referrer,r.referrer)
            """+matching+filter+"""
             ORDER BY COALESCE(p.priority,3) DESC,delivered_at DESC,r.id DESC LIMIT 51 OFFSET ?
            """,me,me,me,me,now,me,search,Referrals.offset(query.page==null?0:query.page));
        return Map.of("totals",totals,"items",items.stream().limit(50).toList(),"more",items.size()>50);
    }

    private String source(String owner,long id) {
        return db.queryForList("SELECT COALESCE(second_referrer,referrer) FROM referral_case r "+SCOPE+" AND r.id=? FOR UPDATE",
            String.class,owner,id).stream().findFirst().orElseThrow(()->new ResponseStatusException(HttpStatus.NOT_FOUND));
    }

    @PostMapping("/priority")
    @Transactional
    void priority(Principal actor,@Valid @RequestBody Priority input) {
        String who=actor.getName();
        String referrer=source(who,input.id);
        db.update("""
            INSERT INTO hr_referrer_priority(owner_name,source_username,priority)
            VALUES (?,?,?) AS incoming ON DUPLICATE KEY UPDATE priority=incoming.priority
            """,who,referrer,input.priority);
    }

    @PostMapping("/follow-up")
    @Transactional
    void follow(Principal actor,@Valid @RequestBody FollowUp input) {
        source(actor.getName(),input.id);
        db.update("UPDATE referral_case SET follow_up_ms=? WHERE id=?",input.at,input.id);
    }
}
