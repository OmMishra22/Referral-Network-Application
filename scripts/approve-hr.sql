-- Operator-only. Set @member and @company to the reviewed request in this same session.
-- A pending request alone grants no role. An existing membership cannot be reassigned here.
INSERT INTO demo_hr_membership (username,company_id)
SELECT username,requested_company FROM career_profile
WHERE username=@member AND requested_company=@company;
SELECT ROW_COUNT() AS approvals;
