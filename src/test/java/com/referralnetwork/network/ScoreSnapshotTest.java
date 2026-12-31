package com.referralnetwork.network;

import java.math.BigDecimal;
import java.time.Duration;
import java.util.concurrent.*;
import java.util.concurrent.atomic.*;
import org.junit.jupiter.api.Test;
import org.springframework.transaction.support.TransactionSynchronizationManager;
import static org.junit.jupiter.api.Assertions.*;

class ScoreSnapshotTest {
    @Test void concurrentReadersShareOneRefreshUntilExpiryOrCommit() throws Exception {
        var reads=new AtomicInteger();
        var time=new AtomicLong();
        var scores=new ScoreSnapshot(()->new ScoreSnapshot.Values("[]",BigDecimal.valueOf(reads.incrementAndGet())),time::get);
        try(var pool=Executors.newFixedThreadPool(4)){
            var results=new java.util.ArrayList<Future<ScoreSnapshot.Values>>();
            for(int i=0;i<12;i++)results.add(pool.submit(scores::current));
            for(var f:results)assertEquals(BigDecimal.ONE,f.get().neutral());
        }
        time.set(Duration.ofSeconds(30).toNanos());
        assertEquals(2,scores.current().neutral().intValue());
        TransactionSynchronizationManager.initSynchronization();
        try {
            scores.changed();
            assertEquals(2,scores.current().neutral().intValue());
            TransactionSynchronizationManager.getSynchronizations().forEach(s->s.afterCommit());
            assertEquals(3,scores.current().neutral().intValue());
        } finally {TransactionSynchronizationManager.clearSynchronization();}
    }
}
