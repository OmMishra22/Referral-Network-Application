# Where the local pilot keeps data

With the default Compose setup, MySQL 8.4 serves database `referral_demo` on
localhost port 3307. Docker mounts the project’s `demo-db` volume at
`/var/lib/mysql`. Run `docker compose config --volumes`
or `docker volume ls` to identify it. Restarting the app or pulling Git keeps
the data. Removing the volume destroys it. Use fictional data only.

| Data | MySQL tables |
|---|---|
| Usernames, salted password and recovery hashes | member_account |
| Attempt windows and referrer invitations | auth_window, referrer_invite |
| Google identity mapping | google_identity |
| Admin credentials, grants and actions | pilot_admin, admin_audit |
| Profile, contact details, HR requests and approvals | sample_profile, career_profile, demo_hr_membership |
| Connections and openings | member_connection, company, job_role |
| Applications, consented email and ownership | referral_case, company_reservation |
| Reports, bell, email dispatch and test verification | task_completion, member_notice, test_mailbox |

Spring Security sessions are held in the running server. Mailpit captures
local test mail separately. Passwords and recovery codes are hashed using
Spring Security's default bcrypt encoder. Ordinary profile fields and PDF
bytes are readable by database operators. Restrict database and backup access.

## Follow one PDF

1. The [browser](../../frontend/src/Documents.tsx) sends a base64 upload.
   [Spring](../../src/main/java/com/referralnetwork/identity/Resumes.java)
   checks size (2 MiB), header and trailer, then requires a clean local ClamAV response. MySQL stores decoded bytes as a
   MEDIUMBLOB in member_resume with an owner and revision.
2. Selecting that résumé copies the revision into referral_resume when the
   case is requested. An upload change before submission fails the request.
   A later replacement leaves the selected copy intact.
3. The owner can download the original through GET /api/me/resume. For a
   case, the browser adds ?referral=ID. Every retrieval checks the session
   and case before scanning the bytes again. The owner, the named HR recipient after delivery with matching company
   membership, and authorized referrers on active V12 shared requests can download.
   Referrer 2 requires a recorded handoff. Older requests keep HR-only sharing. No public
   file URL or email attachment is created. The browser revokes its temporary
   download URL. A local download remains on the recipient's device.
4. Active withdrawal clears the career snapshot and approved email and removes the case PDF.
   Other terminal cases retain stored copies. Agree retention and erasure
   periods before accepting real documents. Existing deliveries have no
   approved email unless captured under V11.

## Product launch path

- Before real onboarding, verify employers and email ownership, validate proxy limits,
  scanner freshness, quarantine policy, TLS, encryption at rest, access auditing,
  retention rules, restore drills and monitored backups. Isolate test services.
- Keep transactional decisions in MySQL. Use managed MySQL with point-in-time
  recovery. Move PDFs to private, versioned object storage with immutable
  references. Recheck authorization before streaming each file. Measure
  query latency and connection pool usage on realistic data before tuning.
- Run multiple Spring instances behind a load balancer with shared sessions.
  Coordinate scheduled outbox workers and make retries idempotent.
- The current MySQL notification outbox is sufficient for pilot email.
  If reporting, notifications and integrations need independent replay,
  write an event record alongside the referral change in the same transaction.
  A relay can publish committed events to Kafka keyed by referral ID. Each
  consumer group tracks its own position. Deduplicate by event ID, monitor
  lag, and isolate failed deliveries for retry. Keep contact details, notes
  and documents out of events. Recheck current access before acting.
  A single case key cannot serialize all requests for a referrer or company,
  so keep quota, consent and reservation checks in the database.

## Private pilot and V15

On EC2 the owner uses an external Compose override binding MySQL to EBS
instead of the local named volume. [Verify the mount](../deployment.md#aws-pilot)
before startup. V15 keeps the current stage's automatic warning timestamp
on referral_case. The indexed generated next_deadline_ms is null outside
timed stages, otherwise the warning or expiry time. The worker locks a small
batch with SKIP LOCKED. The marker, expiry event and applicable member_notice
are committed with the case change. The manual reminded flag is independent.
Email dispatch still has the existing outbox retry semantics.
