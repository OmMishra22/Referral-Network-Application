package com.referralnetwork.network;

import java.math.BigDecimal;
import java.time.Duration;
import java.util.function.LongSupplier;
import java.util.function.Supplier;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.context.annotation.Profile;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Component;
import org.springframework.transaction.support.TransactionSynchronization;
import org.springframework.transaction.support.TransactionSynchronizationManager;

/** Only the anonymous baseline and eligible username/score pairs are shared.
 * Authorization, connections, private priority and final ranking stay in the live SQL query.
 */
@Component
@Profile("members")
class ScoreSnapshot {
    record Values(String pairs,BigDecimal neutral) {
        @Override public String toString(){return "[score snapshot]";}
    }

    static final String CTE="""
        WITH scores AS (
            SELECT who,credibility FROM JSON_TABLE(?, '$[*]' COLUMNS(
                who VARCHAR(50) PATH '$[0]', credibility DECIMAL(6,2) PATH '$[1]'
            )) AS pairs
            LIMIT 18446744073709551615
        ), baseline AS (SELECT ? AS neutral)
        """;
    private static final long TTL=Duration.ofSeconds(30).toNanos();
    private final Supplier<Values> load;
    private final LongSupplier clock;
    private Values cached;
    private long loadedAt;

    @Autowired
    ScoreSnapshot(JdbcTemplate db) {
        this(()->db.queryForObject(Credibility.CTE+"""
            SELECT COALESCE((SELECT JSON_ARRAYAGG(JSON_ARRAY(who,credibility)) FROM scores),JSON_ARRAY()),
                   neutral FROM baseline
            """,(rs,i)->new Values(rs.getString(1),rs.getBigDecimal(2))),System::nanoTime);
    }

    ScoreSnapshot(Supplier<Values> load,LongSupplier clock){
        this.load=load;
        this.clock=clock;
    }

    Values current(){
        // Never publish uncommitted work or hide a writer's own changes.
        if(TransactionSynchronizationManager.isActualTransactionActive()
                && !TransactionSynchronizationManager.isCurrentTransactionReadOnly())return load.get();
        synchronized(this){
            long now=clock.getAsLong();
            if(cached==null || now-loadedAt>=TTL){
                cached=load.get();
                loadedAt=now;
            }
            return cached;
        }
    }

    void changed(){
        if(!TransactionSynchronizationManager.isSynchronizationActive()){invalidate();return;}
        TransactionSynchronizationManager.registerSynchronization(new TransactionSynchronization(){
            @Override public void afterCommit(){invalidate();}
        });
    }

    private synchronized void invalidate(){cached=null;}
}
