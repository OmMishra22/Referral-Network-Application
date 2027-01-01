package com.referralnetwork.network;

import java.time.Duration;
import java.util.Map;
import org.junit.jupiter.api.*;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.transaction.annotation.*;
import static org.junit.jupiter.api.Assertions.*;

@SpringBootTest
@ActiveProfiles("members")
@Transactional(isolation=Isolation.READ_COMMITTED)
class DeadlinesIT {
    @Autowired JdbcTemplate db;
    @Autowired Deadlines deadlines;
    @Autowired Referrals referrals;
    final long now=System.currentTimeMillis();
    final long day=Duration.ofDays(1).toMillis();

    @BeforeEach void members() {
        for(String name:new String[]{"timer_owner","timer_first","timer_second"})
            db.update("INSERT INTO sample_profile(username,display_name) VALUES (?,?)",name,name);
    }

    long create(String stage, Long deadline) {
        db.update("""
            INSERT INTO referral_case(candidate,candidate_name,referrer,second_referrer,company_id,title,stage,
              deadline,second_shared_at) VALUES ('timer_owner','Example','timer_first','timer_second',1,'Demo',?,?,?)
            """,stage,deadline,now-1);
        return db.queryForObject("SELECT LAST_INSERT_ID()",Long.class);
    }

    int count(long id,String who,String kind) {
        return db.queryForObject("SELECT COUNT(*) FROM member_notice WHERE case_id=? AND username=? AND kind=?",
            Integer.class,id,who,kind);
    }

    @Test void onlyCurrentActorOncePerStage() {
        Map.of("requested","timer_first","accepted","timer_first","proposed","timer_owner",
               "handoff","timer_owner","invited","timer_second","routing","timer_second").forEach((stage,actor)->{
            long id=create(stage,now+day);
            deadlines.process(now-1);
            assertEquals(0,count(id,actor,"DEADLINE"));
            deadlines.process(now);
            deadlines.process(now+1);
            assertEquals(1,count(id,actor,"DEADLINE"));
            assertEquals(1,db.queryForObject("SELECT COUNT(*) FROM member_notice WHERE case_id=?",Integer.class,id));
            assertEquals(now+day,db.queryForObject("SELECT deadline FROM referral_case WHERE id=?",Long.class,id));
            assertFalse(db.queryForObject("SELECT reminded FROM referral_case WHERE id=?",Boolean.class,id));
        });
    }

    @Test void eachTimedStageExpiresExactlyAtItsDeadline() {
        for (String state : new String[]{"requested","accepted","handoff","invited","routing","proposed"}) {
            long id=create(state,now);
            deadlines.process(now-1);
            assertEquals(state,stage(id));
            deadlines.process(now);
            assertEquals("expired",stage(id));
            deadlines.process(now+1);
            assertEquals(1,count(id,"timer_owner","EXPIRED"));
        }
    }

    @Test void overdueSkipsWarningAndDoesNotExpireUndatedOrEndedCases() {
        long id=create("requested",now);
        long held=create("delivered",null);
        db.update("UPDATE referral_case SET hold_until=? WHERE id=?",now-1,held);
        long ended=create("withdrawn",null);
        deadlines.process(now);
        deadlines.process(now+day);
        assertEquals(1,count(id,"timer_owner","EXPIRED"));
        assertEquals(0,count(id,"timer_first","DEADLINE"));
        assertEquals(1,db.queryForObject("""
            SELECT COUNT(*) FROM referral_event WHERE referral_id=? AND operation='expire'
            AND stage='expired' AND occurred_ms=?
            """,Integer.class,id,now));
        assertEquals("expired",stage(id));
        assertEquals("delivered",stage(held));
        assertEquals("withdrawn",stage(ended));
    }

    @Test void stageChangeRearmsWarningWithoutSpendingTheManualReminder() {
        long id=create("requested",now+day);
        db.update("UPDATE referral_case SET second_referrer=NULL,second_shared_at=NULL WHERE id=?",id);
        db.update("""
            INSERT INTO member_connection(member_a,member_b,sender,accepted,expires_ms)
            VALUES ('timer_first','timer_owner','timer_owner',true,?)
            """,now+day);
        deadlines.process(now);
        referrals.act(()->"timer_first",new Referrals.Action(id,"accept",null,null,null,null,false));
        long due=db.queryForObject("SELECT deadline FROM referral_case WHERE id=?",Long.class,id);
        deadlines.process(due-day);
        referrals.act(()->"timer_owner",new Referrals.Action(id,"remind",null,null,null,null,false));
        deadlines.process(due-1);
        assertEquals(2,count(id,"timer_first","DEADLINE"));
        assertEquals(1,count(id,"timer_first","REMINDER"));
        assertEquals("accepted",stage(id));
        deadlines.process(due);
        assertEquals("expired",stage(id));
        assertEquals(1,count(id,"timer_owner","EXPIRED"));
    }

    String stage(long id) {
        return db.queryForObject("SELECT stage FROM referral_case WHERE id=?",String.class,id);
    }
}
