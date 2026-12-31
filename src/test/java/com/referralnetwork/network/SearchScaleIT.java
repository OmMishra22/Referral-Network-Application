package com.referralnetwork.network;

import java.util.List;
import java.util.Map;
import java.util.function.Supplier;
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
class SearchScaleIT {
    @Autowired JdbcTemplate db;
    @Autowired Recruitment hr;
    @Autowired Connections people;

    @Test void tenThousandProfiles() {
        db.update("""
            INSERT INTO sample_profile(username,display_name)
            WITH RECURSIVE digits(n) AS (SELECT 0 UNION ALL SELECT n+1 FROM digits WHERE n<99)
            SELECT CONCAT('scale_',a.n,'_',b.n),CONCAT('Synthetic Member ',a.n,' ',b.n)
            FROM digits a CROSS JOIN digits b
            """);
        db.update("INSERT INTO demo_hr_membership VALUES ('scale_0_0',1)");
        var first=search(0);
        assertEquals(true,first.get("more"));
        var rows=(List<?>)first.get("items");
        assertEquals(10,rows.size());
        assertTrue(java.util.Collections.disjoint(rows,(List<?>)search(1).get("items")));
        if (!Boolean.getBoolean("measureSearch")) return;
        measure("directory",()->people.discover(()->"scale_0_0","tic mem",""));
        measure("HR directory",()->search(0));
        db.update("""
            INSERT INTO referral_case(candidate,candidate_name,referrer,company_id,title,stage,recipient,delivered_at)
            SELECT CONCAT('scale_99_',d.n),'Synthetic',username,1,CONCAT('QA ',d.n),'hired','scale_0_0',10
            FROM sample_profile CROSS JOIN (SELECT 1 n UNION SELECT 2 UNION SELECT 3 UNION SELECT 4 UNION SELECT 5) d
            WHERE username REGEXP '^scale_[1-9]_'
            """);
        db.update("""
            INSERT INTO referral_event(referral_id,actor,operation,stage,occurred_ms)
            SELECT id,referrer,'accept','accepted',2 FROM referral_case WHERE recipient='scale_0_0'
            UNION ALL SELECT id,recipient,'hire','hired',10 FROM referral_case WHERE recipient='scale_0_0'
            """);
        measure("HR with 4500 decisions",()->search(0));
        measure("scores alone",()->db.queryForList(Credibility.CTE+"SELECT * FROM baseline"));
    }

    private Map<String,Object> search(int page) {
        return hr.sources(()->"scale_0_0",new Recruitment.SourceFilter("tic mem",null,page,true));
    }

    private void measure(String name,Supplier<?> work) {
        long[] times=new long[40];
        for(int i=-3;i<times.length;i++){
            long start=System.nanoTime();
            work.get();
            if(i>=0)times[i]=System.nanoTime()-start;
        }
        java.util.Arrays.sort(times);
        System.out.printf("%s p95 %.2f ms%n",name,times[37]/1e6);
    }
}
