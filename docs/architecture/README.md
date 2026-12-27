# Modular monolith proposal

Use a modular monolith.

Keep clear domain boundaries while deploying a single primary
application.

## Recommended modules

### 1. Identity

- Accounts.
- Authentication.
- Authorization.
- Profiles.
- Sessions.
- Demo identities.

### 2. Hiring

- Companies.
- HR memberships.
- Verification.
- Terms acceptance.
- Job roles.
- Role closure.

### 3. Network

- Invitations.
- Connections.
- Connection acceptance.
- Connection revocation.
- Private HR referrer priority.

### 4. Referrals

- Referral cases.
- Case participants.
- First-hand vouches.
- Referral routing.
- Consent.
- Disclosure snapshots.
- State transitions.
- Duplicate reservations.
- Referral limits.
- Expiry.
- Referral history.

### 5. Inbox and notifications

- Needs-your-action inbox.
- Notifications.
- Timeline projections.
- Email outbox.
- Delivery retries.

Recommended architecture principles:

- Controllers handle request boundaries.
- Application services coordinate use cases.
- Domain logic enforces business rules.
- Repository or persistence components handle database interaction.
- Server-side authorization is mandatory.
- Read projections expose only allowed information.
- Avoid returning persistence entities directly to clients.
- Use transactions for related business changes.
- Keep business logic out of frontend-only checks.
- Keep modules independently understandable and testable.
- Avoid distributed infrastructure without evidence of need.

Where a business command changes application state, record the
corresponding audit event and notification outbox entries in the same
transaction where appropriate.

## State and audit contract

```text
The originally specified referral states are:

draft
awaiting_consent
awaiting_intermediary
submitted
under_review
shortlisted
interview
offer
joined

End states:

declined
expired
rejected
withdrawn
duplicate
closed

Joined is also treated as a completed hiring outcome.

Every transition must be recorded with:

- Previous state.
- New state.
- Actor.
- Server timestamp.
- Reason.
- Applicable case version.

Use server-authorized commands instead of unrestricted status updates.

Proposed main transition path:

New application
    → draft

draft
    → awaiting_consent

awaiting_consent
    → submitted
      for an eligible direct referral

awaiting_consent
    → awaiting_intermediary
      for a two-hop referral

awaiting_intermediary
    → submitted
      after intermediary acceptance and all eligibility checks

submitted
    → under_review
    → shortlisted
    → interview
    → offer
    → joined

Other proposed transitions:

Pending participant declines
    → declined

Applicable deadline reached
    → expired

Duplicate reservation detected
    → duplicate

Eligible HR rejection
    → rejected

Candidate withdrawal
    → withdrawn

Role or application closure
    → closed
```

When a submission changes:

Invalidate applicable consent and route acceptance.
Return the case to the appropriate editable or consent-required state.
Require fresh consent before resubmission.

The detailed state transition table must explicitly define permitted
actors, preconditions, side effects and invalid transitions.

Do not change finalized product rules through implementation
shortcuts.

Record invitation events and vouch events even when they do not change
the main referral state.

End states should not silently reopen.

A new referral attempt may require a new case where permitted.

A withdrawal is distinct from a normal hiring rejection because it
also revokes access and releases the duplicate reservation.
