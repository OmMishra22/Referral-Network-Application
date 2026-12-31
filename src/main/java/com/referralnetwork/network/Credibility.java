package com.referralnetwork.network;

/** Shared only by HR queries. Each eligible participant contributes to the baseline. */
final class Credibility {
    private Credibility() {}

    // Acceptance and decline already enforce the active deadline under a case lock.
    // Expiry after an acceptance (e.g. awaiting candidate consent) is not a missed response.
    static final String CTE = """
        WITH facts AS (
          SELECT r.candidate,r.referrer,r.second_referrer,r.second_shared_at,r.second_accepted_at,
            r.stage='expired' timed_out,
            (r.delivered_at IS NOT NULL AND r.stage IN ('hired','rejected')) decided,
            r.stage='hired' hired,
            MAX(e.operation IN ('shortlist','interview','offer','hire') AND e.actor=r.recipient) passed,
            (MAX(e.operation='attended' AND e.actor=r.recipient) OR
              (MAX(e.operation='noShow' AND e.actor=r.recipient) AND
               MAX(e.operation='offer' AND e.actor=r.recipient))) interviewed,
            MAX(e.operation IN ('accept','decline') AND e.actor=r.referrer) first_reply,
            MAX(e.operation IN ('accept','decline') AND e.actor=r.second_referrer) second_reply
          FROM referral_case r JOIN referral_event e ON e.referral_id=r.id
          GROUP BY r.id
        ), participation AS (
          SELECT referrer who,candidate,decided,hired,passed,interviewed,first_reply replied,timed_out FROM facts
          UNION ALL
          SELECT second_referrer,candidate,decided AND second_accepted_at IS NOT NULL,hired,passed,interviewed,
            second_reply,timed_out FROM facts WHERE second_shared_at IS NOT NULL
        ), totals AS (
          SELECT who,SUM(decided) n,COUNT(DISTINCT IF(decided,candidate,NULL)) candidates,
            SUM(decided AND passed) s,SUM(decided AND interviewed) i,SUM(decided AND hired) h,
            SUM(replied) replies,SUM(replied OR timed_out) requests
          FROM participation GROUP BY who
        ), rates AS (
          SELECT COALESCE(SUM(s)/NULLIF(SUM(n),0),0) ps,COALESCE(SUM(i)/NULLIF(SUM(n),0),0) pi,
            COALESCE(SUM(h)/NULLIF(SUM(n),0),0) ph,COALESCE(SUM(replies)/NULLIF(SUM(requests),0),0) pr
          FROM totals
        ), scores AS (
          SELECT t.who,ROUND((20*(s+5*ps)+20*(i+5*pi)+10*(h+5*ph))/(n+5)
            +30*(replies+5*pr)/(requests+5),2) credibility
          FROM totals t CROSS JOIN rates
          WHERE n>=5 AND candidates>=3
          -- Materialize once for the baseline and the indexed per-person join.
          LIMIT 18446744073709551615
        ), baseline AS (
          SELECT COALESCE((SELECT AVG(credibility) FROM scores),20*ps+20*pi+10*ph+30*pr) neutral FROM rates
        )
        """;
    // No verified-employer or work-domain evidence exists yet. No V bonus for self-reported data.
    static String rank(String priority) {
        return "ROUND(17.5*(COALESCE("+priority+",3)-1)+0.3*COALESCE(sc.credibility,neutral),2) AS rankScore";
    }
}
