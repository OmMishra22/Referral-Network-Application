# Security requirements

The loopback-only demo uses two synthetic users, session login, CSRF and a database
membership check on reads and writes. Its in-memory accounts and shared sample database
are for one local tester. Use no real data. Remaining items are design and test obligations.

Profile reads and writes derive the owner from the authenticated session. Do not
enter real information. Users of the same sample login share its saved profile.
The browser-only walkthrough contains public synthetic fixtures. Its role selector
is a simulation, never an authenticated identity or permission check.

Completion reports derive the username from the session for every read and
write. A CSV export contains only interval bounds, task labels and counts.
Anyone sharing a sample login can view that login's activity. Treat exports as
private and keep synthetic accounts separate from any real data.

Every request must be authorized on the server.

Important controls:

- Secure authentication.
- Session-based authentication as originally proposed.
- Session rotation where appropriate.
- Secure cookie settings.
- HttpOnly cookies.
- Appropriate SameSite policies.
- CSRF protection.
- Input validation.
- Output encoding.
- Rate limits where justified.
- Secure single-use invitation tokens.
- Appropriate expiration.
- Safe authorization failures.
- Protection against cross-user access.
- Protection against cross-company access.
- Safe handling of stale requests.
- Private data excluded from logs.
- No secrets committed to Git.
- No real personal information in seed data.
- Appropriate private-response cache controls.
- Expiring private file access if file uploads are later introduced.

Before granting case access, evaluate relevant conditions:

- Authenticated identity.
- Account role.
- Company membership.
- Current participant relationship.
- Current connection eligibility.
- Current company verification.
- Current terms acceptance.
- Valid consent scope.
- Current referral state.
- Current disclosure version.
- Revocation and withdrawal state.

Test that:

- A candidate cannot see another candidate's private data.
- A referrer cannot read unauthorized applications.
- An intermediary cannot inspect unauthorized details.
- An HR account cannot access another company's applications.
- Another HR account cannot see a colleague's private priority.
- A withdrawn application cannot be opened using an old URL.
- A stale consent cannot authorize edited data.
- Demo users cannot access real data.
- Private priority cannot leak through API responses, emails or HTML.

For the first competition loop, avoiding unnecessary file uploads was
proposed to reduce privacy and deployment complexity.

Do not introduce external data processing without considering privacy
and approval.

## Professional pilot

The members profile replaces the in-memory demo identities. Use a separate
database and test data. Only professional registration is enabled. The server
assigns the role, reserves demo identities and stores Spring Security bcrypt
hashes with independent salts. Signup links are general entry points without
tokens, authorization, recipient tracking or automatic connections. Admin approval and one-time password recovery are local pilot features.
Real contact verification remains pending.

Before admitting real users, require TLS and secure session cookies, request
and login throttles, abuse monitoring, verified recovery, HR authorization,
privacy and retention decisions, and an exercised backup restoration process.
Never expose a demo database or place credentials in Vercel frontend settings.

V5 stores only simulated messages for example.test in test_mailbox. Their codes
are visible to the issuing account in simulated mode and hidden in Mailpit mode. Never use its verified flag for
authorization, recovery or proof of real mailbox ownership. Google identities
use the verified Google subject and a separate opaque profile key. They do not
grant HR membership or automatically link to a password account.

## Staff boundary

V10 keeps administrators in a separate table and reserves the `admin.`
namespace. BCrypt protects staff passwords. One-time bootstrap is inactive
without PILOT_ADMIN_PASSWORD and never overwrites a populated table.
Admin routes check Spring Security authorities and recheck actor versions
under lock for writes. Disabling and editing invalidate active sessions.
Audit entries have no passwords, profile bodies or application contents.
There is no destructive admin deletion path. Treat the management grant
as a privileged account. Back up the pilot before migration.

The local mail dispatcher is off in the hosted profile. Outbox rows carry
event types and internal IDs. Messages contain no case or contact details.
Verification codes are read from the separate test mailbox at dispatch.
Mailpit is loopback-only. SMTP delivery can repeat after a crash before
the transaction commits. A real provider needs a verified recipient source,
rate limits, delivery monitoring, retention policy and TLS configuration.

## Before using real recruitment data in India

Keep the pilot fictional. The application note is the candidate's shared
message, and the vouch is a shared referral statement. Neither field is
a place for confidential HR feedback. The current product has no private
recruiter notes field. Avoid collecting such notes in any shared payload,
timeline, log, exported report or email.

Before onboarding real people, review the DPDP Act 2023 (especially
sections 3–8 and 11–13), the final 2025 Rules, their separate commencement
notifications and subsequent amendments with qualified counsel. Check the
[Ministry's publications](https://www.meity.gov.in/) and
[Gazette](https://egazette.gov.in/). These links are starting points.
Live verification of the texts is still outstanding.

- Document which party determines the purpose for each disclosure. Check
  lawful basis separately for candidate, platform and employer processing.
  Avoid assuming an employment exception covers every referral.
- Confirm applicable notices, consent and withdrawal mechanisms, access,
  correction, erasure and grievance handling. Review processor contracts,
  security controls, incident reporting, and any applicable age restrictions.
- Assign a retention purpose, deletion trigger and accountable owner per
  data type, including PDF snapshots, invitations, event logs, backups and
  failed sign-ins. Test deletion and restoration against these rules. Check
  mandatory preservation periods and legal holds before setting defaults.
  A phased commencement date by itself sets no retention period for notes.
