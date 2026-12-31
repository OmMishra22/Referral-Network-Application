package com.referralnetwork.network;

import com.referralnetwork.identity.Notices;
import org.springframework.context.annotation.Profile;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.*;

@Component
@Profile("members")
class Deadlines {
    private final JdbcTemplate db;
    private final Notices notices;
    private final ScoreSnapshot scores;

    Deadlines(JdbcTemplate db, Notices notices,ScoreSnapshot scores) {
        this.scores=scores;
        this.db=db;
        this.notices=notices;
    }

    private record Due(long id,long deadline,String candidate,String actor) {}

    @Scheduled(initialDelay=15000,fixedDelay=30000)
    @Transactional(isolation=Isolation.READ_COMMITTED)
    public void tick() {
        process(System.currentTimeMillis());
    }

    // Share the same row lock as referral actions. A busy case is retried next tick.
    void process(long now) {
        var cases=db.query("""
            SELECT id,deadline,candidate,
              CASE WHEN stage IN ('requested','accepted') THEN referrer
                   WHEN stage IN ('handoff','proposed') THEN candidate
                   WHEN second_shared_at IS NOT NULL THEN second_referrer END
            FROM referral_case WHERE next_deadline_ms<=?
            ORDER BY next_deadline_ms,id LIMIT 100 FOR UPDATE SKIP LOCKED
            """,(rs,i)->new Due(rs.getLong(1),rs.getLong(2),rs.getString(3),rs.getString(4)),now);
        for (Due item:cases) {
            if (item.deadline<=now) {
                db.update("UPDATE referral_case SET stage='expired',hold_until=NULL WHERE id=?",item.id);
                db.update("""
                    INSERT INTO referral_event(referral_id,actor,operation,stage,occurred_ms)
                    VALUES (?,'[system]','expire','expired',?)
                    """,item.id,item.deadline);
                scores.changed();
                notices.add(item.candidate,Notices.Kind.EXPIRED,item.id);
            } else if (item.actor!=null) {
                db.update("UPDATE referral_case SET deadline_warned_ms=? WHERE id=?",now,item.id);
                notices.add(item.actor,Notices.Kind.DEADLINE,item.id);
            }
        }
    }
}
