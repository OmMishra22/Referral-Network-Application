package com.referralnetwork.activity;

import java.security.Principal;
import java.time.Duration;
import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.transaction.annotation.Propagation;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.server.ResponseStatusException;

@RestController
public class Completions {
    public enum Task {
        POST("Role posted"), PROFILE("Profile updated"), CONNECTION("Network action"), REFERRAL("Referral action"),
        SCREEN("Screening started"), ATTENDED("Interview completed"), NO_SHOW("Interview no-show");

        private final String label;
        Task(String label) {
            this.label = label;
        }
    }

    record Bucket(long at, String type, long count) {}

    private final JdbcClient db;

    Completions(JdbcClient db) {
        this.db = db;
    }

    @Transactional(propagation = Propagation.MANDATORY)
    public void record(Principal owner, Task task) {
        db.sql("INSERT INTO task_completion (username, task_type, completed_ms) VALUES (?, ?, ?)")
                .params(owner.getName(), task.label, System.currentTimeMillis()).update();
    }

    @GetMapping("/api/me/completions")
    public List<Bucket> read(Principal owner, @RequestParam long from, @RequestParam long until) {
        // Allow two adjacent calendar months, including timezone transitions.
        if (from < 0 || until <= from || until - from > Duration.ofDays(64).toMillis()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST);
        }
        return db.sql("""
                SELECT MIN(completed_ms), task_type, COUNT(*)
                FROM task_completion
                WHERE username = ? AND completed_ms >= ? AND completed_ms < ?
                GROUP BY completed_ms DIV 60000, task_type
                ORDER BY MIN(completed_ms)
                """).params(owner.getName(), from, until)
                .query((rs, i) -> new Bucket(rs.getLong(1), rs.getString(2), rs.getLong(3))).list();
    }
}
