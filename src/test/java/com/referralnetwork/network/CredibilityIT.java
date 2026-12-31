package com.referralnetwork.network;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.transaction.annotation.Transactional;
import static org.junit.jupiter.api.Assertions.*;

@SpringBootTest
@ActiveProfiles("members")
@Transactional
class CredibilityIT {
    @Autowired JdbcTemplate db;

    @Test void smoothedRatesUseDistinctCasesOnBothHopsAndSeparateResponseDenominators() {
        for(String who:new String[]{"score_one","score_two","score_hr","score_a","score_b","score_c"})
            db.update("INSERT INTO sample_profile(username,display_name,discoverable) VALUES (?,?,TRUE)",who,who);
        for(int i=0;i<7;i++){
            String stage=i==0?"hired":i<5?"rejected":i==5?"declined":"expired";
            db.update("""
                INSERT INTO referral_case(candidate,candidate_name,referrer,second_referrer,
                  second_shared_at,second_accepted_at,company_id,title,stage,recipient,delivered_at)
                VALUES (?,'Applicant','score_one','score_two',3,?,1,'QA',?,'score_hr',?)
                """,i==4?"score_c":i%2==0?"score_a":"score_b",i<5?4:null,stage,i<5?5:null);
            long id=db.queryForObject("SELECT LAST_INSERT_ID()",Long.class);
            event(id,"score_one","accept",stage);
            if(i<6)event(id,"score_two",i==5?"decline":"accept",stage);
            if(i<3)event(id,"score_hr","shortlist",stage);
            if(i<2){
                event(id,"score_hr","attended",stage);
                event(id,"score_hr","attended",stage);
            }
            if(i==2 || i==3)event(id,"score_hr","noShow",stage);
            if(i==2)event(id,"score_hr","offer",stage);
            if(i<5)event(id,"score_hr",i==0?"hire":"reject",stage);
        }
        var result=db.queryForMap(Credibility.CTE+"""
            SELECT ps,pi,ph,pr,
              (SELECT credibility FROM scores WHERE who='score_one') first_score,
              (SELECT credibility FROM scores WHERE who='score_two') second_score
            FROM rates
            """);
        double common=20*(3+5*num(result,"ps"))/10 +20*(3+5*num(result,"pi"))/10 +10*(1+5*num(result,"ph"))/10;
        assertEquals(common+30*(7+5*num(result,"pr"))/12,num(result,"first_score"),.006);
        assertEquals(common+30*(6+5*num(result,"pr"))/12,num(result,"second_score"),.006);
        db.update("UPDATE referral_case SET candidate='score_b' WHERE candidate='score_c'");
        assertEquals(0,db.queryForObject(Credibility.CTE+"SELECT COUNT(*) FROM scores WHERE who='score_one'",Integer.class));
    }

    private static double num(java.util.Map<String,Object> row,String key) {
        return ((Number)row.get(key)).doubleValue();
    }

    private void event(long id,String actor,String action,String stage){
        db.update("INSERT INTO referral_event(referral_id,actor,operation,stage,occurred_ms) VALUES (?,?,?,?,10)",
            id,actor,action,stage);
    }
}
