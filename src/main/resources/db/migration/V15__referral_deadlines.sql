-- Milliseconds UTC. The first due time is the warning, the second is expiry.
-- A hold has its own review time and never creates a referral deadline.
ALTER TABLE referral_case
    ADD COLUMN deadline_warned_ms BIGINT,
    ADD COLUMN next_deadline_ms BIGINT GENERATED ALWAYS AS (
        CASE WHEN stage IN ('requested','accepted','handoff','proposed','invited','routing')
             AND withdrawn_at IS NULL AND delivered_at IS NULL THEN
            IF(deadline_warned_ms IS NULL,deadline-86400000,deadline)
        END
    ) VIRTUAL,
    ADD INDEX due_referrals(next_deadline_ms,id);
