# Proposed persistence model

[V3](../../src/main/resources/db/migration/V3__task_completions.sql) adds indexed
task history scoped by username and completion time. The event shares the write
transaction. Profile writes lock the row before comparing normalized values.
The history excludes profile fields, role titles and walkthrough events.

[V2](../../src/main/resources/db/migration/V2__private_sample_profiles.sql) adds one
private sample profile per demo username. The login credentials stay outside MySQL.
There are no referral records in this table.

The [first migration](../../src/main/resources/db/migration/V1__demo_hiring.sql) creates company, demo_hr_membership and job_role for a synthetic demo. The lists below are conceptual entities from planning.

They are not claims about existing database tables or files.

Identity:

- Account.
- Profile.
- Session.
- DemoWorkspace.

Hiring:

- Company.
- CompanyMembership.
- CompanyVerification.
- TermsAcceptance.
- JobRole.

Network:

- Invitation.
- Connection.
- PrivatePriority.

Referral:

- ReferralCase.
- ReferralParticipant or explicit participant references.
- VouchVersion.
- DisclosureVersion.
- Consent.
- CompanyHold.
- ReferralPairHistory.
- ReferralAllocation or equivalent quota enforcement.
- CaseEvent.

Notifications:

- Notification.
- Outbox.
- DeliveryAttempt where necessary.

Important conceptual constraints:

Account:

- Unique verified login identity within the appropriate isolation
  boundary.
- Professional or HR account type.

Invitation:

- Purpose.
- Intended recipient.
- Secure single-use token stored appropriately.
- Issue timestamp.
- Expiry timestamp.
- Redemption information.
- Reminder information.
- Last meaningful activity where applicable.

Connection:

- Two participating accounts.
- Connection status.
- Appropriate uniqueness constraints.
- Acceptance or revocation timestamps.

PrivatePriority:

- Owning HR account.
- Referrer.
- Priority constrained to 1–5.
- Private owner-only access.

ReferralCase:

- Candidate.
- First referrer.
- Optional single intermediary.
- Named receiving HR.
- Company.
- Job role.
- Current state.
- Current applicable deadline.
- Version for concurrency control.
- Submission timestamp.

VouchVersion:

- Relationship details.
- First-hand evidence.
- Vouch content.
- Author.
- Version.

DisclosureVersion:

- Exact information being shared.
- Specific recipients.
- Referral route.
- Relevant content version.

Consent:

- Candidate.
- Exact disclosure version.
- Consent decision.
- Consent timestamp.
- Revocation information.

CompanyHold:

- Candidate.
- Company.
- Winning referral case.
- Initial successful HR submission timestamp.
- Reservation expiry.
- Release information where applicable.

CaseEvent:

- Actor or system.
- Previous state.
- New state.
- Action.
- Reason.
- Server timestamp.
- Case version.

Outbox:

- Event identity.
- Intended recipient.
- Channel.
- Delivery status.
- Retry information.
- Idempotency information.

Avoid collecting unnecessary personal information.

Separate sensitive data from safe application metadata.

Do not create migrations until the relevant implementation decisions
are approved.

## Concurrency tests

The application must handle race conditions correctly.

Specifically test:

- Two referrals reaching HR simultaneously for the same candidate
  and company.
- Concurrent attempts to exceed the five-candidate limit.
- Concurrent attempts to exceed the five-open-case limit.
- Two reciprocal referrals submitted simultaneously.
- Consent withdrawal during submission.
- Consent modification during HR review.
- Connection revocation during submission.
- Duplicate invitation redemption.
- Repeated button submissions.
- Concurrent expiry and acceptance.
- Repeated notification delivery.

Use appropriate database transactions, constraints, locking,
optimistic versions and idempotency.

Lock shared records in a consistent order where necessary.

Recheck authorization and eligibility within the relevant transaction.

Ensure that one winning application cannot be overwritten by another
concurrent application.

Test against the actual database technology where behavior depends on
database-specific semantics.

Avoid relying only on in-memory substitutes for transaction-sensitive
tests.
