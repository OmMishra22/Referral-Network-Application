package com.referralnetwork.network;

import java.util.ArrayList;
import java.util.Collections;
import java.util.List;
import java.util.concurrent.Callable;
import java.util.concurrent.CyclicBarrier;
import java.util.concurrent.Executors;
import java.util.concurrent.TimeUnit;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.web.server.ResponseStatusException;
import static org.junit.jupiter.api.Assertions.*;

@SpringBootTest
@ActiveProfiles("members")
class ReleaseRaces {
    @Autowired JdbcTemplate db;
    @Autowired Referrals referrals;
    @Autowired Deadlines deadlines;

    static List<Integer> concurrent(List<Callable<Integer>> calls) throws Exception {
        var gate = new CyclicBarrier(calls.size());
        try (var pool = Executors.newFixedThreadPool(calls.size())) {
            var results = new ArrayList<java.util.concurrent.Future<Integer>>();
            for (var call : calls) results.add(pool.submit(() -> {
                gate.await(10,TimeUnit.SECONDS);
                try { return call.call(); }
                catch (ResponseStatusException denied) { return denied.getStatusCode().value(); }
            }));
            var codes = new ArrayList<Integer>();
            for (var result : results) codes.add(result.get(20,TimeUnit.SECONDS));
            return codes;
        }
    }

    @Test void sixCandidatesSubmitTogether() throws Exception {
        assertEquals("referral_judge",db.queryForObject("SELECT DATABASE()",String.class));
        String ref="release_ref";
        db.update("INSERT INTO sample_profile(username,display_name) VALUES (?,?)",ref,ref);
        var calls = new ArrayList<Callable<Integer>>();
        for (int i=0;i<6;i++) {
            String who="release_candidate_"+i;
            db.update("INSERT INTO sample_profile(username,display_name) VALUES (?,?)",who,who);
            db.update("INSERT INTO member_connection VALUES (?,?,?,true,0)",who,ref,who);
            calls.add(() -> {
                referrals.request(() -> who,new Referrals.Request(ref,1,null,"Same role",null,null,null,true,false,null,null,false));
                return 200;
            });
        }
        var results=concurrent(calls);
        assertEquals(5,Collections.frequency(results,200),results.toString());
        assertEquals(1,Collections.frequency(results,429));
    }

    @Test void overdueAcceptanceAndApprovalRaceWithScheduler() throws Exception {
        assertEquals("referral_judge",db.queryForObject("SELECT DATABASE()",String.class));
        for (String action : List.of("accept","approve")) {
            String stage=action.equals("accept")?"requested":"proposed";
            String actor=action.equals("accept")?"judge_first":"judge_candidate";
            String title="Race "+action;
            db.update("""
                INSERT INTO referral_case(candidate,candidate_name,referrer,company_id,title,stage,recipient,deadline)
                VALUES ('judge_candidate','Synthetic','judge_first',1,?,?,'judge_hr',1)
                """,title,stage);
            long id=db.queryForObject("SELECT id FROM referral_case WHERE title=?",Long.class,title);
            var results=concurrent(List.of(() -> {
                referrals.act(() -> actor,new Referrals.Action(id,action,null,null,"judge_candidate@example.test",null,false));
                return 200;
            },() -> { deadlines.tick(); return 200; }));
            assertEquals(410,results.getFirst());
            deadlines.tick();
            assertEquals("expired",db.queryForObject("SELECT stage FROM referral_case WHERE id=?",String.class,id));
            assertEquals(1,db.queryForObject("SELECT COUNT(*) FROM referral_event WHERE referral_id=? AND operation='expire'",Integer.class,id));
            assertEquals(0,db.queryForObject("SELECT COUNT(*) FROM company_reservation WHERE referral_id=?",Integer.class,id));
        }
    }
}
