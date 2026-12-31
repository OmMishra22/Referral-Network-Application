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

    private final ScoreSnapshot scores;
    Recruitment(JdbcTemplate db,ScoreSnapshot scores) { this.db=db; this.scores=scores; }

    record SourceFilter(@Size(max=60) String search,@Min(1) @Max(5) Integer priority,Integer page,Boolean discover) {}

    @PostMapping("/sources")
    @Transactional(readOnly=true)
    Map<String,Object> sources(Principal actor,@Valid @RequestBody SourceFilter input) {
        String me=actor.getName();
        String search=input.search==null?"":input.search.strip();
        int offset=Referrals.offset(input.page==null?0:input.page);
        var snapshot=scores.current();
        if(Boolean.TRUE.equals(input.discover)){
            var members=db.queryForList(ScoreSnapshot.CTE+"""
                SELECT ranked.peer,ranked.name,ranked.credibility,h.company_id company
                FROM (
                  SELECT p.username peer,p.display_name name,sc.credibility,COALESCE(sc.credibility,neutral) ordering
                  FROM sample_profile p LEFT JOIN scores sc ON sc.who=p.username CROSS JOIN baseline
                  WHERE p.username NOT IN (?, 'professional', 'hr')
                    AND EXISTS (SELECT 1 FROM demo_hr_membership WHERE username=?)
                    AND LOCATE(?,CONCAT_WS(' @',p.display_name,p.username))>0
                    AND p.username NOT IN (
                      SELECT IF(c.member_a=?,c.member_b,c.member_a) FROM member_connection c
                      WHERE (c.member_a=? OR c.member_b=?) AND (c.accepted OR c.expires_ms>?)
                    )
                  ORDER BY ordering DESC,p.username LIMIT 11 OFFSET ?
                ) ranked LEFT JOIN demo_hr_membership h ON h.username=ranked.peer
                ORDER BY ranked.ordering DESC,ranked.peer
                """,snapshot.pairs(),snapshot.neutral(),me,me,search,me,me,me,System.currentTimeMillis(),offset);
            return Map.of("items",members.stream().limit(10).toList(),"more",members.size()>10);
        }
        var rows=db.queryForList(ScoreSnapshot.CTE+"""
            SELECT p.username AS peer,p.display_name AS name,COALESCE(pr.priority,3) AS priority,
              sc.credibility,%s
            FROM member_connection c JOIN sample_profile p ON p.username=IF(c.member_a=?,c.member_b,c.member_a)
            LEFT JOIN hr_referrer_priority pr ON pr.owner_name=? AND pr.source_username=p.username
            LEFT JOIN scores sc ON sc.who=p.username CROSS JOIN baseline
            WHERE (c.member_a=? OR c.member_b=?) AND c.accepted
              AND EXISTS (SELECT 1 FROM demo_hr_membership WHERE username=?)
              AND NOT EXISTS (SELECT 1 FROM demo_hr_membership WHERE username=p.username)
              AND (? IS NULL OR COALESCE(pr.priority,3)=?)
              AND LOCATE(?,CONCAT_WS(' @',p.display_name,p.username))>0
            ORDER BY rankScore DESC,p.username LIMIT 11 OFFSET ?
            """.formatted(Credibility.rank("pr.priority")),snapshot.pairs(),snapshot.neutral(),me,me,me,me,me,input.priority,input.priority,search,offset);
        return Map.of("items",rows.stream().limit(10).toList(),"more",rows.size()>10);
    }

    record Period(@Positive long start,@Positive long end) {}

    // Count each delivery once, including applications that have since left the desk.
    @PostMapping("/report")
    Map<String,Object> report(Principal actor,@Valid @RequestBody Period range) {
        Referrals.require(range.start<range.end,HttpStatus.BAD_REQUEST);
        return db.queryForMap("""
            SELECT COUNT(*) AS received,COUNT(reviewed) AS reviewed,COUNT(shortlisted) AS shortlisted,
              COUNT(interviewed) AS interviewed,COUNT(IF(stage='hired',1,NULL)) AS hired,
              COUNT(IF(stage='rejected',1,NULL)) AS rejected,AVG(hire_time) AS averageMs
            FROM (
              SELECT r.id,r.stage,
                MAX(IF(e.operation IN ('screen','shortlist','interview','offer','hire','reject','close'),1,NULL)) reviewed,
                MAX(IF(e.operation='shortlist',1,NULL)) shortlisted,
                MAX(IF(e.operation='attended',1,NULL)) interviewed,
                MIN(IF(e.operation='hire' AND e.occurred_ms>=r.delivered_at,e.occurred_ms-r.delivered_at,NULL)) hire_time
              FROM referral_case r LEFT JOIN referral_event e ON e.referral_id=r.id AND e.actor=r.recipient
              WHERE r.recipient=? AND r.delivered_at>=? AND r.delivered_at<? AND r.withdrawn_at IS NULL
                AND EXISTS (SELECT 1 FROM demo_hr_membership h WHERE h.username=r.recipient AND h.company_id=r.company_id)
              GROUP BY r.id,r.stage
            ) cohort
            """,actor.getName(),range.start,range.end);
    }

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
        var snapshot=scores.current();
        var totals=db.queryForMap("""
            SELECT COUNT(*) AS total,COUNT(IF(follow_up_ms<?,1,NULL)) AS due,
              COUNT(IF(stage='interview' AND interview_ms>=? AND interview_ms<?,1,NULL)) AS today,
              COUNT(hold_until) AS held,COUNT(IF(stage='offer',1,NULL)) AS offers
            FROM referral_case r
            """+matching,end,start,end,me,search);
        // Join priority only for this authenticated HR owner. Sort before pagination.
        var items=db.queryForList(ScoreSnapshot.CTE+Referrals.CASE_FIELDS+"""
            ,COALESCE(second_referrer,referrer) AS finalReferrer,sc.credibility,%s,
             COALESCE(p.priority,3) AS priority,follow_up_ms AS followUp,delivered_at AS receivedAt
            FROM referral_case r LEFT JOIN hr_referrer_priority p
              ON p.owner_name=r.recipient AND p.source_username=COALESCE(r.second_referrer,r.referrer)
            LEFT JOIN scores sc ON sc.who=COALESCE(r.second_referrer,r.referrer) CROSS JOIN baseline
            """.formatted(Credibility.rank("p.priority"))+matching+filter+"""
             ORDER BY rankScore DESC,delivered_at DESC,r.id DESC LIMIT 11 OFFSET ?
            """,snapshot.pairs(),snapshot.neutral(),me,me,me,me,now,me,search,Referrals.offset(query.page==null?0:query.page));
        return Map.of("totals",totals,"items",items.stream().limit(10).toList(),"more",items.size()>10);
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
