INSERT INTO sample_profile(username,display_name)
WITH RECURSIVE digits(n) AS (SELECT 0 UNION ALL SELECT n+1 FROM digits WHERE n<99)
SELECT CONCAT('scale_',a.n,'_',b.n),CONCAT('Synthetic Member ',a.n,' ',b.n) FROM digits a CROSS JOIN digits b;
INSERT INTO member_connection
SELECT 'judge_hr',username,'judge_hr',true,0 FROM sample_profile WHERE username REGEXP '^scale_[0-4]_';
INSERT INTO referral_case(candidate,candidate_name,referrer,company_id,title,stage,recipient,delivered_at)
SELECT CONCAT('scale_99_',d.n),'Synthetic',username,1,CONCAT('QA ',d.n),'hired','judge_hr',10
FROM sample_profile CROSS JOIN (SELECT 1 n UNION SELECT 2 UNION SELECT 3 UNION SELECT 4 UNION SELECT 5) d
WHERE username REGEXP '^scale_[1-9]_';
INSERT INTO referral_event(referral_id,actor,operation,stage,occurred_ms)
SELECT id,referrer,'accept','accepted',2 FROM referral_case WHERE recipient='judge_hr'
UNION ALL SELECT id,recipient,'hire','hired',10 FROM referral_case WHERE recipient='judge_hr';
