package com.referralnetwork.network;

import java.net.URI;
import java.security.Principal;
import java.time.*;
import java.util.List;
import java.util.Map;
import com.referralnetwork.activity.Completions;
import com.referralnetwork.identity.Notices;
import com.referralnetwork.identity.Notices.Kind;
import jakarta.validation.Valid;
import jakarta.validation.constraints.*;
import org.springframework.context.annotation.Profile;
import org.springframework.http.HttpStatus;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.transaction.annotation.Isolation;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

@Profile("members")
@RestController
class Referrals {
    private final JdbcTemplate db;
    private final Connections edges;
    private final Completions completions;
    private final Notices notices;
    private final ScoreSnapshot scores;

    Referrals(JdbcTemplate db, Connections edges, Completions completions, Notices notices,ScoreSnapshot scores) {
        this.scores=scores;
        this.notices=notices;
        this.db=db;
        this.edges=edges;
        this.completions=completions;
    }

    record Request(@NotBlank @Size(max=50) String referrer, long company, Long job,
                   @Size(max=100) String title, @Size(max=500) String link, @Size(max=600) String note,
                   @Pattern(regexp="[0-9a-f-]{36}") String revision, Boolean share, Boolean advance, Long invitation,
                   @Size(max=254) String email, Boolean allowHidden) {}
    record Action(long id, @NotBlank String action, @Size(max=50) String recipient, @Size(max=600) String vouch,
                  @Size(max=254) String email, Long at, Boolean hide) {}
    record Case(long id, String candidate, String referrer, Long job, long company, String stage,
                String recipient, Long holdUntil, Long deadline,String second,
                boolean secondVisible,boolean advance,String approvedEmail,String title,boolean share,boolean allowHidden) {
        String last() { return second==null ? referrer : second; }
    }

    static void require(boolean valid, HttpStatus status) {
        if (!valid) throw new ResponseStatusException(status);
    }

    static int offset(int page) {
        require(page >= 0 && page <= 100000, HttpStatus.BAD_REQUEST);
        return page*10;
    }

    record Filter(@Size(max=60) String candidate, @Pattern(regexp="all|candidate|first|second") String lane) {}

    private static class Conflict extends RuntimeException {
        Conflict(String code) { super(code); }
    }

    @ExceptionHandler(Conflict.class)
    @ResponseStatus(HttpStatus.CONFLICT)
    Map<String,String> conflict(Conflict error) {
        return Map.of("code",error.getMessage());
    }

    // The newest scheduling event starts a new attendance decision. Ignore holds and resumes.
    private static final String NO_SHOW = """
        COALESCE((SELECT ev.operation='noShow' FROM referral_event ev
          WHERE ev.referral_id=r.id AND ev.operation IN ('interview','noShow','attended')
          ORDER BY ev.id DESC LIMIT 1),0)
        """;

    static final String CASE_FIELDS = """
            SELECT id,candidate,candidate_name AS candidateName,referrer,job_id AS job,
              company_id AS company,title,link,note,recipient,recipient_name AS recipientName,
              second_referrer AS second,second_name AS secondName,second_headline AS secondHeadline,
              advance_consent AS advance,career_snapshot AS career,
              IF(candidate=? AND advance_consent,shared_email,NULL) AS approvedEmail,
              IF(r.stage='interview',%s,0) AS noShow,
              interview_ms AS interviewAt,attended_ms AS attendedAt,allow_hidden AS allowHidden,recipient_headline AS recipientHeadline,vouch,deadline,hold_until AS holdUntil,reminded,
              IF(recipient=? AND delivered_at IS NOT NULL,shared_email,NULL) AS contactEmail,
              (candidate=? OR recipient=? OR career_snapshot IS NOT NULL) AND EXISTS(SELECT 1 FROM referral_resume d WHERE d.referral_id=r.id) AS attached,
              IF(deadline<=?,'expired',stage) AS stage
            """.formatted(NO_SHOW);

    @RequestMapping(value="/api/network",method={RequestMethod.GET,RequestMethod.POST})
    Map<String,Object> network(Principal actor, @RequestParam(defaultValue="0") int page,
            @RequestParam(defaultValue="0") int people, @RequestParam(defaultValue="0") int jobs,
            @Valid @RequestBody(required=false) Filter filter) {
        String lane=filter==null || filter.lane==null ? "all" : filter.lane;
        String name=filter==null ? "" : text(filter.candidate);
        String me=actor.getName();
        long now=System.currentTimeMillis();
        var cases=db.queryForList("""
            %s,IF(candidate=? AND hide_second,'hide','show') AS hideSecond,
              IF(candidate=? AND hide_hr,'hide','show') AS hideHr
            FROM referral_case r WHERE
              (?='all' OR (?='candidate' AND candidate=?) OR (?='first' AND referrer=?) OR (?='second' AND second_referrer=?))
              AND LOCATE(?,candidate_name)>0 AND (candidate=? OR
              (withdrawn_at IS NULL AND (deadline IS NULL OR deadline>?) AND
              ((stage IN %s AND (referrer=? OR (second_referrer=? AND second_shared_at IS NOT NULL)))
               OR (recipient=? AND delivered_at IS NOT NULL AND EXISTS
               (SELECT 1 FROM demo_hr_membership h WHERE h.username=r.recipient AND h.company_id=r.company_id)))))
            ORDER BY CASE WHEN candidate=? AND stage='interview' AND interview_ms>?
              THEN interview_ms ELSE 9223372036854775807 END, id DESC LIMIT 11 OFFSET ?
            """.formatted(CASE_FIELDS,Stages.ACTIVE_SQL),me,me,me,me,now,me,me,lane,lane,me,lane,me,lane,me,name,me,now,me,me,me,me,now,offset(page));
        for(var row:cases) {
            boolean hideSecond="hide".equals(row.remove("hideSecond"));
            boolean hideHr="hide".equals(row.remove("hideHr"));
            if(hideSecond) {
                row.put("second","[referrer]");
                row.put("secondName","Another referrer");
                row.remove("secondHeadline");
            }
            if(hideHr) {
                row.put("recipient","[hr]");
                row.put("recipientName","HR");
                row.remove("recipientHeadline");
            }
            // Free-form vouches may identify a hidden person.
            if(hideSecond || hideHr) row.remove("vouch");
        }
        // Aggregate across pages. No case identifiers, times or candidate details.
        var outcomes=db.queryForMap("""
            SELECT COUNT(IF(stage='hired',1,NULL)) AS hired,
              COUNT(IF(stage='rejected',1,NULL)) AS rejected,COUNT(IF(stage='closed',1,NULL)) AS closed
            FROM referral_case WHERE delivered_at IS NOT NULL AND withdrawn_at IS NULL
              AND (referrer=? OR (second_referrer=? AND second_accepted_at IS NOT NULL))
            """,me,me);
        var contacts=edges.contacts(me,offset(people));
        var roles=db.queryForList("""
            SELECT id,company_id AS company,title FROM job_role WHERE is_open
            ORDER BY id DESC LIMIT 11 OFFSET ?
            """,offset(jobs));
        return Map.of("more",Map.of("people",contacts.size()>10,"jobs",roles.size()>10,"page",cases.size()>10),
            "outcomes",outcomes,"invitations",db.queryForList("""
            SELECT i.id,i.title,i.company_id AS company,i.claimant,i.expires_ms AS expires,
              p.display_name AS name,COALESCE(c.accepted,0) AS connected
            FROM referrer_invite i LEFT JOIN sample_profile p ON p.username=i.claimant
            LEFT JOIN member_connection c ON c.member_a=LEAST(i.owner_name,i.claimant)
              AND c.member_b=GREATEST(i.owner_name,i.claimant)
            WHERE i.owner_name=? AND i.expires_ms>? ORDER BY i.id DESC LIMIT 50
            """,me,now),"email",db.queryForList("SELECT email FROM career_profile WHERE username=?",String.class,me)
                .stream().findFirst().orElse(""),"resume",db.queryForList("SELECT revision FROM member_resume WHERE username=?",String.class,me)
                .stream().findFirst().orElse(""),"username",me,"connections",contacts.stream().limit(10).toList(),"cases",cases.stream().limit(10).toList(),
            "companies",db.queryForList("SELECT id,name FROM company ORDER BY id LIMIT 50"),
            "roles",roles.stream().limit(10).toList());
    }

    private void lockPeople(String candidate,String referrer,String second) {
        var users=db.queryForList("""
            SELECT username FROM sample_profile WHERE username IN (?,?,?) ORDER BY username FOR UPDATE
            """,String.class,candidate,referrer,second);
        require(users.size()==(second==null ? 2 : 3) && users.contains(referrer),HttpStatus.FORBIDDEN);
        edges.requireAccepted(candidate,referrer);
        if (second!=null) {
            require(users.contains(second),HttpStatus.FORBIDDEN);
            edges.requireAccepted(referrer,second);
        }
    }

    private void available(String candidate,long company,long now) {
        if (!db.queryForList("""
            SELECT 1 FROM company_reservation WHERE candidate=? AND company_id=? AND expires_ms>?
            """,candidate,company,now).isEmpty()) throw new Conflict("reserved");
    }

    private void checkReverse(String me,String referrer,long now) {
        var deliveries=db.queryForList("""
            SELECT delivered_at FROM referral_case WHERE candidate=? AND (referrer=? OR second_referrer=?) AND delivered_at IS NOT NULL
            ORDER BY delivered_at DESC LIMIT 1
            """,Long.class,referrer,me,me);
        if (!deliveries.isEmpty() && sixMonths(deliveries.getFirst())>now) throw new Conflict("reverse");
    }

    private static long sixMonths(long time) {
        return Instant.ofEpochMilli(time).atZone(ZoneOffset.UTC).plusMonths(6).toInstant().toEpochMilli();
    }

    private String listing(Long job,long company) {
        var rows=db.queryForList("""
            SELECT title FROM job_role WHERE id=? AND company_id=? AND is_open FOR SHARE
            """,String.class,job,company);
        require(rows.size()==1,HttpStatus.BAD_REQUEST);
        return rows.getFirst();
    }

    private void eligible(String referrer,String recipient,long company) {
        edges.requireAccepted(referrer,recipient);
        require(!db.queryForList("""
            SELECT 1 FROM demo_hr_membership WHERE username=? AND company_id=? FOR SHARE
            """,recipient,company).isEmpty(),HttpStatus.FORBIDDEN);
    }

    private static String text(String s) { return s == null ? "" : s.strip(); }

    private static String roleKey(String title) {
        return title.replaceAll("(?U)\\s+"," ").strip();
    }

    private void slot(String me,String who,long company,String title,long now) {
        var open=db.queryForList("""
            SELECT candidate,company_id,title FROM referral_case WHERE (referrer=? OR (second_referrer=? AND second_accepted_at IS NOT NULL))
            AND stage IN %s
            AND (deadline IS NULL OR deadline>?)
            """.formatted(Stages.ACTIVE_SQL),who,who,now);
        for (var row : open) {
            if (me.equals(row.get("candidate")) && ((Number)row.get("company_id")).longValue()==company
                    && roleKey(title).equalsIgnoreCase(roleKey((String)row.get("title"))))
                throw new Conflict("duplicate_request");
        }
        require(open.size()<5,HttpStatus.TOO_MANY_REQUESTS);
    }

    private void confirmEmail(String me,String email) {
        require(email!=null && !email.isBlank() &&
            db.queryForList("SELECT email FROM career_profile WHERE username=? FOR SHARE",
                String.class,me).contains(email),HttpStatus.PRECONDITION_FAILED);
    }

    record OutcomeQuery(@NotNull @Pattern(regexp="hired|rejected|closed") String stage, Integer page) {}

    // This projection grants no access to the case, history, contact data or documents.
    @PostMapping("/api/referrals/outcomes")
    Map<String,Object> outcomes(Principal actor,@Valid @RequestBody OutcomeQuery input) {
        var rows=db.queryForList("""
            SELECT r.candidate_name AS name,r.title AS role,c.name AS company,
              (SELECT e.occurred_ms FROM referral_event e WHERE e.referral_id=r.id AND e.stage=r.stage
               ORDER BY e.id DESC LIMIT 1) AS at
            FROM referral_case r JOIN company c ON c.id=r.company_id
            WHERE r.stage=? AND r.withdrawn_at IS NULL AND r.delivered_at IS NOT NULL
              AND (r.referrer=? OR (r.second_referrer=? AND r.second_accepted_at IS NOT NULL))
            ORDER BY at DESC,r.id DESC LIMIT 11 OFFSET ?
            """,input.stage,actor.getName(),actor.getName(),offset(input.page==null?0:input.page));
        return Map.of("items",rows.stream().limit(10).toList(),"more",rows.size()>10);
    }

    @PostMapping("/api/referrals")
    @Transactional(isolation=Isolation.READ_COMMITTED)
    void request(Principal actor,@Valid @RequestBody Request input) {
        String me=actor.getName();
        lockPeople(me,input.referrer,null);
        long now=System.currentTimeMillis();
        require(db.queryForList("SELECT username FROM demo_hr_membership WHERE username IN (?,?) FOR SHARE",
            me,input.referrer).isEmpty(),HttpStatus.FORBIDDEN);
        require(!db.queryForList("SELECT id FROM company WHERE id=?",input.company).isEmpty(),HttpStatus.BAD_REQUEST);
        available(me,input.company,now);
        checkReverse(me,input.referrer,now);
        // lockPeople serializes every new slot for this referrer. The global cap also bounds any one role.
        String title=input.job==null ? text(input.title) : listing(input.job,input.company);
        String link=text(input.link);
        require(!title.isBlank(),HttpStatus.BAD_REQUEST);
        if (input.invitation!=null) {
            require(Boolean.TRUE.equals(input.share) && db.update("""
                DELETE FROM referrer_invite WHERE id=? AND owner_name=? AND claimant=?
                  AND company_id=? AND title=? AND expires_ms>?
                """,input.invitation,me,input.referrer,input.company,title,now)==1,HttpStatus.CONFLICT);
        }
        slot(me,input.referrer,input.company,title,now);
        boolean advance=Boolean.TRUE.equals(input.advance);
        boolean share=Boolean.TRUE.equals(input.share);
        if (advance) {
            require(share,HttpStatus.BAD_REQUEST);
            confirmEmail(me,input.email);
        }
        if (!link.isEmpty()) {
            try {
                URI url=URI.create(link);
                require(input.job==null && "https".equals(url.getScheme()) && url.getHost()!=null
                    && url.getUserInfo()==null,HttpStatus.BAD_REQUEST);
            } catch (IllegalArgumentException e) { throw new ResponseStatusException(HttpStatus.BAD_REQUEST); }
        }
        db.update("""
            INSERT INTO referral_case(candidate,candidate_name,referrer,company_id,job_id,title,link,note,stage,deadline)
            SELECT username,display_name,?,?,?,?,?,?,'requested',? FROM sample_profile WHERE username=?
            """,input.referrer,input.company,input.job,title,link,text(input.note),now+Duration.ofDays(7).toMillis(),me);
        if (share) db.update("""
            UPDATE referral_case r JOIN sample_profile p ON p.username=r.candidate
            LEFT JOIN career_profile c ON c.username=p.username
            SET r.allow_hidden=?,r.advance_consent=?,r.shared_email=?,r.career_snapshot=CONCAT_WS(CHAR(10),
              NULLIF(p.headline,''),NULLIF(p.summary,''),NULLIF(p.skills,''),NULLIF(c.location,''),
              NULLIF(c.experience,''),NULLIF(c.education,''),NULLIF(c.projects,''),
              NULLIF(c.certifications,''),NULLIF(c.preferences,''),NULLIF(c.portfolio,''))
            WHERE r.id=LAST_INSERT_ID()
            """,Boolean.TRUE.equals(input.allowHidden),advance,advance ? input.email : null);
        if (input.revision!=null) {
            require(db.update("""
                INSERT INTO referral_resume(referral_id,document)
                SELECT LAST_INSERT_ID(),document FROM member_resume WHERE username=? AND revision=?
                """,me,input.revision)==1,HttpStatus.PRECONDITION_FAILED);
        }
        long id=db.queryForObject("SELECT LAST_INSERT_ID()",Long.class);
        notices.add(input.referrer,Kind.REQUEST,id);
        recordEvent(id,me,"request");
        completions.record(actor,Completions.Task.REFERRAL);
    }

    @PostMapping("/api/referrals/act")
    @Transactional(isolation=Isolation.READ_COMMITTED)
    void act(Principal actor,@Valid @RequestBody Action input) {
        String me=actor.getName();
        var rows=db.query("""
            SELECT id,candidate,referrer,job_id,company_id,stage,recipient,hold_until,deadline,
                   second_referrer,second_shared_at IS NOT NULL,advance_consent,shared_email,title,
                   career_snapshot IS NOT NULL,allow_hidden FROM referral_case
            WHERE id=? AND withdrawn_at IS NULL AND
              (candidate=? OR referrer=? OR (second_referrer=? AND second_shared_at IS NOT NULL) OR (recipient=? AND delivered_at IS NOT NULL)) FOR UPDATE
            """,(rs,i) -> new Case(rs.getLong(1),rs.getString(2),rs.getString(3),rs.getObject(4,Long.class),
            rs.getLong(5),rs.getString(6),rs.getString(7),rs.getObject(8,Long.class),rs.getObject(9,Long.class),
            rs.getString(10),rs.getBoolean(11),rs.getBoolean(12),rs.getString(13),rs.getString(14),rs.getBoolean(15),rs.getBoolean(16)),
            input.id,me,me,me,me);
        require(rows.size()==1,HttpStatus.FORBIDDEN);
        Case c=rows.getFirst();
        boolean candidate=me.equals(c.candidate);
        boolean referrer=me.equals(c.referrer);
        boolean hr=me.equals(c.recipient);
        boolean second=me.equals(c.second);
        if (candidate && input.action.equals("withdraw")) {
            require(c.deadline==null || c.deadline>System.currentTimeMillis(),HttpStatus.GONE);
            if (!Stages.ACTIVE.contains(c.stage))
                throw new Conflict("inactive");
            db.update("""
                UPDATE referral_case SET stage='withdrawn',withdrawn_at=?,hold_until=NULL,deadline=NULL,
                 follow_up_ms=NULL,interview_ms=NULL,shared_email=NULL,career_snapshot=NULL,second_name=NULL,second_headline=NULL,note='',link='',candidate_name='',vouch=NULL,recipient_name=NULL,recipient_headline=NULL
                WHERE id=?
                """,System.currentTimeMillis(),c.id);
            notices.revoke(c.id);
            notices.add(c.referrer,Kind.WITHDRAWN,null);
            if (c.secondVisible) notices.add(c.second,Kind.WITHDRAWN,null);
            if (Stages.REVIEW.contains(c.stage))
                notices.add(c.recipient,Kind.WITHDRAWN,null);
            db.update("DELETE FROM referral_resume WHERE referral_id=?",c.id);
            db.update("DELETE FROM company_reservation WHERE referral_id=?",c.id);
        } else {
            lockPeople(c.candidate,c.referrer,"delegate".equals(input.action) && referrer && c.stage.equals("accepted")
                ? input.recipient : c.second);
            if (hr) eligible(c.last(),me,c.company);
            long now=System.currentTimeMillis();
            require(c.deadline==null || c.deadline>now,HttpStatus.GONE);
            boolean assigned=referrer && List.of("requested","accepted").contains(c.stage)
                || second && List.of("invited","routing").contains(c.stage)
                || hr && Stages.REVIEW.contains(c.stage);
            boolean held=c.holdUntil!=null && c.holdUntil>now;
            require(!held || input.action.equals("resume") || input.action.equals("remind"),HttpStatus.CONFLICT);
            boolean hide=Boolean.TRUE.equals(input.hide);
            if(hide)require(List.of("delegate","propose").contains(input.action)
                && (!c.advance || c.allowHidden),HttpStatus.CONFLICT);
            switch(input.action) {
                case "hold","resume" -> {
                    require(assigned && held==input.action.equals("resume"),HttpStatus.FORBIDDEN);
                    db.update("UPDATE referral_case SET hold_until=? WHERE id=?",
                            held ? null : now+Duration.ofDays(1).toMillis(),c.id);
                }
                case "remind" -> {
                    require(candidate && c.stage.equals("accepted"),HttpStatus.FORBIDDEN);
                    require(db.update("UPDATE referral_case SET reminded=true WHERE id=? AND NOT reminded",c.id)==1,
                            HttpStatus.CONFLICT);
                }
                case "accept" -> {
                    if (second && c.stage.equals("invited")) {
                        checkReverse(c.candidate,c.second,now);
                        slot(c.candidate,c.second,c.company,c.title,now);
                        db.update("UPDATE referral_case SET second_accepted_at=? WHERE id=?",now,c.id);
                        transition(c,"routing",now+Duration.ofDays(10).toMillis());
                    } else {
                        require(referrer && c.stage.equals("requested"),HttpStatus.FORBIDDEN);
                        transition(c,"accepted",now+Duration.ofDays(10).toMillis());
                    }
                }
                case "decline" -> {
                    require(((referrer || second) && assigned)
                        || (candidate && List.of("handoff","proposed").contains(c.stage)),HttpStatus.FORBIDDEN);
                    transition(c,"declined",null);
                }
                case "delegate" -> {
                    require(referrer && c.stage.equals("accepted") && c.share && input.recipient!=null,HttpStatus.FORBIDDEN);
                    require(!text(input.vouch).isBlank(),HttpStatus.BAD_REQUEST);
                    require(db.queryForList("SELECT 1 FROM demo_hr_membership WHERE username=? FOR SHARE",
                            input.recipient).isEmpty(),HttpStatus.FORBIDDEN);
                    checkReverse(c.candidate,input.recipient,now);
                    db.update("""
                        UPDATE referral_case r JOIN sample_profile p ON p.username=?
                        SET r.hide_second=?,r.second_referrer=p.username,r.second_name=p.display_name,
                            r.second_headline=p.headline,r.vouch=COALESCE(?,r.vouch) WHERE r.id=?
                        """,input.recipient,hide,text(input.vouch),c.id);
                    if (c.advance) inviteSecond(c,input.recipient,now);
                    else {
                        transition(c,"handoff",now+Duration.ofDays(5).toMillis());
                        notices.add(c.candidate,Kind.HANDOFF,c.id);
                    }
                }
                case "approveSecond" -> {
                    require(candidate && c.stage.equals("handoff"),HttpStatus.FORBIDDEN);
                    inviteSecond(c,c.second,now);
                }
                case "propose" -> {
                    boolean direct=referrer && c.stage.equals("accepted");
                    require(direct || (second && c.stage.equals("routing")),HttpStatus.FORBIDDEN);
                    require((!direct || !text(input.vouch).isBlank()) && !c.candidate.equals(input.recipient)
                        && !c.referrer.equals(input.recipient),HttpStatus.BAD_REQUEST);
                    eligible(me,input.recipient,c.company);
                    db.update("""
                        UPDATE referral_case r JOIN sample_profile p ON p.username=?
                        SET r.hide_hr=?,r.recipient=p.username,r.recipient_name=p.display_name,
                            r.recipient_headline=p.headline,r.vouch=COALESCE(?,r.vouch) WHERE r.id=?
                        """,input.recipient,hide,direct ? text(input.vouch) : null,c.id);
                    if (c.advance) {
                        deliver(c,input.recipient,c.approvedEmail,now);
                        notices.add(c.candidate,Kind.UPDATE,c.id);
                    } else {
                        transition(c,"proposed",now+Duration.ofDays(5).toMillis());
                        notices.add(c.candidate,Kind.PROPOSAL,c.id);
                    }
                }
                case "approve" -> {
                    require(candidate && c.stage.equals("proposed"),HttpStatus.FORBIDDEN);
                    confirmEmail(me,input.email);
                    deliver(c,c.recipient,input.email,now);
                }
                case "attended","noShow" -> {
                    require(hr && assigned,HttpStatus.FORBIDDEN);
                    require(c.stage.equals("interview") && Boolean.TRUE.equals(db.queryForObject("""
                        SELECT interview_ms<=? AND attended_ms IS NULL AND NOT (%s)
                        FROM referral_case r WHERE r.id=?
                        """.formatted(NO_SHOW),Boolean.class,now,c.id)),HttpStatus.CONFLICT);
                    if(input.action.equals("attended"))
                        db.update("UPDATE referral_case SET attended_ms=? WHERE id=?",now,c.id);
                }
                case "screen","shortlist","interview","offer","hire","close","reject" -> {
                    require(hr && assigned,HttpStatus.FORBIDDEN);
                    String stage=switch(input.action) {
                        case "screen" -> from(c,"screening","delivered");
                        case "shortlist" -> from(c,"shortlisted","delivered","screening");
                        case "interview" -> {
                            String next=from(c,"interview","screening","shortlisted","interview");
                            require(input.at!=null && input.at>now && input.at<253402300800000L,HttpStatus.BAD_REQUEST);
                            db.update("UPDATE referral_case SET interview_ms=?,attended_ms=NULL WHERE id=?",input.at,c.id);
                            yield next;
                        }
                        case "offer" -> {
                            require(Boolean.TRUE.equals(db.queryForObject("""
                                SELECT attended_ms IS NOT NULL OR (%s) FROM referral_case r WHERE r.id=?
                                """.formatted(NO_SHOW),Boolean.class,c.id)),HttpStatus.CONFLICT);
                            yield from(c,"offer","interview");
                        }
                        case "hire" -> from(c,"hired","offer");
                        case "close" -> from(c,"closed","shortlisted","interview","offer");
                        default -> "rejected";
                    };
                    transition(c,stage,null);
                    if (!Stages.ACTIVE.contains(stage)) {
                        db.update("UPDATE referral_case SET follow_up_ms=NULL WHERE id=?",c.id);
                        Kind result=switch(stage) {
                            case "hired" -> Kind.HIRED;
                            case "rejected" -> Kind.REJECTED;
                            default -> Kind.CLOSED;
                        };
                        notices.add(c.referrer,result,null);
                        if (c.secondVisible) notices.add(c.second,result,null);
                    }
                }
                default -> throw new ResponseStatusException(HttpStatus.BAD_REQUEST);
            }
            switch (input.action) {
                case "approve","propose","delegate","approveSecond" -> { /* Notified in the transition. */ }
                case "hire" -> notices.add(c.candidate,Kind.HIRED,c.id);
                case "interview" -> notices.add(c.candidate,Kind.INTERVIEW,c.id);
                case "remind" -> notices.add(c.referrer,Kind.REMINDER,c.id);
                default -> notices.add(candidate ? c.referrer : c.candidate,Kind.UPDATE,c.id);
            }
        }
        recordEvent(c.id,me,input.action);
        if(List.of("accept","decline","hire","reject").contains(input.action))scores.changed();
        completions.record(actor,switch(input.action){
            case "screen" -> Completions.Task.SCREEN;
            case "attended" -> Completions.Task.ATTENDED;
            case "noShow" -> Completions.Task.NO_SHOW;
            default -> Completions.Task.REFERRAL;
        });
    }

    private static String from(Case c,String next,String... allowed) {
        require(List.of(allowed).contains(c.stage),HttpStatus.CONFLICT);
        return next;
    }

    private void recordEvent(long id,String actor,String action) {
        db.update("""
            INSERT INTO referral_event(referral_id,actor,operation,stage,occurred_ms,interview_ms)
            SELECT id,?,?,stage,?,IF(stage='interview' AND ?='interview',interview_ms,NULL)
            FROM referral_case WHERE id=?
            """,actor,action,System.currentTimeMillis(),action,id);
    }

    @GetMapping("/api/referrals/history")
    List<Map<String,Object>> history(Principal user,@RequestParam long referral,
            @RequestParam(required=false) Long before) {
        String me=user.getName();
        // A left join distinguishes a pre-history case from an unauthorized one.
        var rows=db.queryForList("""
            SELECT e.id,CASE
              WHEN r.candidate=? AND r.hide_second AND e.actor=r.second_referrer THEN '[referrer]'
              WHEN r.candidate=? AND r.hide_hr AND e.actor=r.recipient THEN '[hr]'
              ELSE e.actor END AS actor,e.operation AS action,e.stage,e.occurred_ms AS at,e.interview_ms AS interviewAt
            FROM referral_case r LEFT JOIN referral_event e ON e.referral_id=r.id AND e.id<?
            WHERE r.id=? AND (r.candidate=? OR (r.withdrawn_at IS NULL AND
                (r.deadline IS NULL OR r.deadline>?) AND
                ((r.stage IN %s AND (r.referrer=? OR (r.second_referrer=? AND r.second_shared_at IS NOT NULL)))
                 OR (r.recipient=? AND r.delivered_at IS NOT NULL AND EXISTS
                    (SELECT 1 FROM demo_hr_membership h WHERE h.username=r.recipient AND h.company_id=r.company_id)))))
            ORDER BY e.id DESC LIMIT 11
            """.formatted(Stages.ACTIVE_SQL),me,me,before==null?Long.MAX_VALUE:before,referral,me,System.currentTimeMillis(),me,me,me);
        require(!rows.isEmpty(),HttpStatus.NOT_FOUND);
        return rows.getFirst().get("id")==null ? List.of() : rows;
    }

    private void inviteSecond(Case c,String who,long now) {
        db.update("UPDATE referral_case SET second_shared_at=? WHERE id=?",now,c.id);
        transition(c,"invited",now+Duration.ofDays(3).toMillis());
        notices.add(who,Kind.SECOND,c.id);
        if (c.advance) notices.add(c.candidate,Kind.UPDATE,c.id);
    }

    private void deliver(Case c,String recipient,String email,long now) {
        eligible(c.last(),recipient,c.company);
        if (c.job!=null) listing(c.job,c.company);
        available(c.candidate,c.company,now);
        checkReverse(c.candidate,c.referrer,now);
        if (c.second!=null) checkReverse(c.candidate,c.second,now);
        db.update("""
            INSERT INTO company_reservation(candidate,company_id,referral_id,expires_ms)
            VALUES (?,?,?,?) AS incoming ON DUPLICATE KEY UPDATE
            referral_id=incoming.referral_id,expires_ms=incoming.expires_ms
            """,c.candidate,c.company,c.id,sixMonths(now));
        db.update("UPDATE referral_case SET delivered_at=?,shared_email=? WHERE id=?",now,email,c.id);
        transition(c,"delivered",null);
        notices.add(recipient,Kind.DELIVERY,c.id);
        notices.add(c.referrer,Kind.UPDATE,c.id);
        if (c.second!=null) notices.add(c.second,Kind.UPDATE,c.id);
    }

    private void transition(Case c,String stage,Long deadline) {
        db.update("UPDATE referral_case SET stage=?,deadline=?,deadline_warned_ms=NULL,hold_until=NULL WHERE id=?",stage,deadline,c.id);
    }
}
