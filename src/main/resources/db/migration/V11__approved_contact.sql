-- Only a new, explicit approval grants access. Existing deliveries stay NULL.
ALTER TABLE referral_case ADD COLUMN shared_email VARCHAR(254);
