# Referral policy

Owner decisions from the handover. Recommendations and unresolved details are marked separately. See [decision log](decisions.md).

## Accounts

1. Professional
2. HR

Candidate, referrer and intermediary are contextual roles within a
particular referral case.

They are not separate permanent account types.

A Professional can be:

- A candidate in one referral case.
- A referrer in another referral case.
- An intermediary in another referral case.

Avoid creating unnecessary additional account types.

Company is an organizational entity.

An HR account is associated with a company through an authorized
membership.

Real-world company and HR verification still requires a future
business decision.

For the competition demo, use clearly labelled verified and unverified
sample companies and HR accounts.

## 8.1 direct referral connections

Candidate → First Referrer → HR

Required accepted connections:

- Candidate and first referrer.
- First referrer and HR.

The first referrer must be connected to the receiving HR.

An invitation alone does not automatically establish an accepted
connection unless the agreed connection acceptance process has been
completed.

## 8.2 two-hop referral connections

Candidate → First Referrer → Second Referrer → HR

The second referrer is also called the intermediary.

Required accepted connections:

- Candidate and first referrer.
- First referrer and second referrer.
- Second referrer and HR.

Every adjacent connection in the chain must be accepted.

The second referrer must have an accepted connection with the
receiving HR.

The first referrer does not need a direct HR connection when a valid
second referrer is used.

Maximum one intermediary.

There must never be a third referrer in the current product scope.

In the signed-in pilot, Referrer 2 receives nothing until authorized.
Consent permits review of the application and optional PDF before acceptance.

The exact fields visible to the intermediary after acceptance must
remain consistent with the candidate's consent.

## Request routing and platform invitations

The initial referral request goes to the accepted first referrer. Only then
does that person propose an HR recipient or ask an intermediary for a contact.
D21 requires consent at each new recipient or explicit advance consent for
the bounded route. Only the first referrer provides the original vouch.
Participants may invite professionals or HR to join independently of a case.
An invitation cannot forward a case or grant access to its contents.

## Manual holds

The assigned referrer or intermediary may decline, and the receiving HR may
reject. A reviewer may pause a pending decision and resume it. A hold ending
returns it for a manual decision without automatic rejection or extension of
other deadlines. Existing withdrawal rights continue during a hold.

## 8.3 duplicate ownership and six-month reservation

The first complete, consented application that successfully reaches
HR reserves the candidate at that company for six months.

The reservation begins when the application actually reaches HR.

It does not begin at initial draft creation, invitation, vouch
creation or initial consent if the application has not yet reached HR.

The duplicate restriction is based on the combination of:

Candidate + Company

It applies across job roles within that company.

Later attempts during the active reservation should only reveal:

"Already in process"

Do not reveal details of the original application, referrer, HR,
role, status or other personal information in duplicate responses.

Implement transaction-safe duplicate prevention.

Concurrent attempts must not result in two successful reservations.

Use six calendar months unless a different interpretation is approved.

## 8.4 withdrawal

Only the candidate can withdraw, and only during an active, unexpired case,
including a hold. Rejection or closure retains the reservation until its
original end. Declined and expired requests cannot be withdrawn either.

When a candidate withdraws:

- Stop further access to shared candidate information immediately.
- Remove the application from active HR review access.
- Prevent future requests from reading the withdrawn information.
- Invalidate applicable private access links.
- Cancel inappropriate pending notifications and actions.
- Record the withdrawal event.
- Release the six-month duplicate reservation.

The owner explicitly confirmed that withdrawal releases the
reservation.

This supersedes the previous planning proposal to retain the
reservation after withdrawal.

Do not accidentally release another application's reservation.

Preserve only the minimum appropriate audit history under an agreed
retention policy.

Already viewed information cannot physically be recalled. Explain that
limitation honestly.

## 8.5 referral limits

The owner selected D18 for direct pilot cases. Count requests through shortlist. Expiry, rejection, decline, closure or withdrawal frees a slot. Check reverse pairs for six calendar months from HR delivery.

Maximum five candidates per job role per referrer.

This is not a global limit of five candidates for an entire job role.

Maximum five open referral cases per referrer across roles.

Referrer 2 consumes a slot only upon acceptance. Both referrers are
subject to the six-month reverse rule following HR delivery.

Use transactional enforcement to prevent concurrent over-allocation.

## 8.6 HR private priority

HR assigns a private priority from 1 to 5 to the referrer.

Priority is assigned to the referrer, not to an individual candidate
or referral case.

Each HR user should maintain their own private priority for a
referrer.

HR receives referral cases only through accepted connections.

The HR queue uses the private rank defined in D32.

Confirmed in D23 (private HR ordering):

- Direct referral uses the first referrer's priority.
- Two-hop referral uses the final referrer's priority because this
  person is connected to HR.
- D32 replaces priority-only sorting with private blended ranking.
- Default to 3. For ties use newest delivery first, then highest case ID.

Priority must never be available to other users.

Do not expose it through:

- Candidate screens.
- Referrer screens.
- Intermediary screens.
- Other HR accounts.
- Shared API responses.
- Shared DTOs.
- Email.
- Notifications.
- Shared timelines.
- Logs.
- Analytics events accessible to others.
- HTML source or hidden frontend values delivered to unauthorized
  users.
- Queue position displayed to candidates.

Use server-side access control and separate owner-only projections.

## 8.7 consent

No candidate personal data reaches a company before valid consent.

In stepwise mode the candidate reviews the following before each handoff.
D21 also permits advance consent to a bounded route before names are known.

- Who receives the information.
- Which company receives the information.
- The HR representative and optional second referrer, by role when hidden under D30.
- What information each recipient receives.
- Which version of the application is being shared.
- The vouch, withheld where it may identify a hidden participant.

Changing who receives the information requires new consent.

Changing what is shared requires new consent.

Changing a submitted referral requires fresh consent.

An old consent must not authorize modified data or a modified
recipient list.

Use immutable disclosure snapshots or equivalent versioning.

The recommended approach is to suspend access to the superseded
disclosure immediately and request consent for the new version.

The exact re-review state and reservation behavior for edited
applications must be defined before implementation.

Withdrawal must stop access and release the reservation.

## 8.8 company and HR verification

For the competition:

- Use synthetic sample companies.
- Seed verified sample companies.
- Seed sample HR representatives.
- Include pending or unverified examples when useful for demonstrating
  access restrictions.
- Label the verification as sample/demo verification.

For a real startup:

D35 approves labels and explanations only. The [proposed checks](verification.md)
remain undecided for real deployment. No sample label confers privileges
or credibility points.

Do not claim that a real verification infrastructure exists.

Potential future verification mechanisms can be evaluated separately.

A referrer may invite an HR contact who is not yet on the platform.

An invited or unverified HR contact must see only a safe summary until
company verification and applicable terms acceptance are completed.

The summary must not leak candidate personal data.

A verified company alone does not automatically grant access to a
candidate.

Valid consent, accepted connections and case authorization are still
required.

## 8.9 expiry and reminders

Original invitation expiry:

7 days if the invitation has not been accepted.

Accepted invitation with unfinished vouch:

The applicant must have a one-time reminder option.

If the referrer accepts but does not complete the vouch, the invitation
or associated pending referral should expire after 10 days of
inactivity.

The earlier proposed seven-day timeout for an accepted unfinished
draft is superseded by the owner's 10-day inactivity rule.

Consent expiry:

5 days.

Intermediary acceptance expiry:

3 days.

Recommended implementation:

- Store deadlines server-side.
- Use UTC timestamps.
- Enforce deadlines at request time.
- Use scheduled background processing for expiry and notifications.
- Do not rely solely on background jobs.
- Prevent repeated reminder abuse.

Clarify which meaningful actions reset the 10-day inactivity clock.

Do not assume that opening a page or sending a reminder automatically
resets the deadline without agreement.

## 8.10 other referral restrictions

No self-referral.

No reciprocal referral within six months.

Maximum one intermediary.

No invalid participant overlap within a case.

No unauthorized access to another candidate's case.

No unauthorized access across company boundaries.

No submission to HR through an unaccepted connection.

No submission against a closed role.

No duplicate reservation for the same candidate and company.

No application progression through unsupported state transitions.

The recommended interpretation for reciprocal referrals is to check
reverse candidate/referrer relationships across companies for six
calendar months from successful HR submission.

Confirm edge cases involving intermediary participation before
implementing them.

## Administration

D19 adds a separate operator identity. Admin is never a signup option or
referral participant. Approval grants HR for the reviewed company only.
Professional and HR remain the two member account types.

## Direct pilot clarification (D20)

A connection invite can be cancelled by the sender before acceptance.
Either member can remove an accepted connection once no active case uses
that link. The five slots span distinct open requests. A second submission
for the same candidate, referrer, company and normalized title is blocked.
Only a company reservation conflict uses “Already in process”.

Consent includes the exact career email for the selected HR recipient, who may be hidden under D30.
An address change before submission requires a new review. A later edit
does not update HR's copy. Withdrawal revokes future access and clears the
copy. This does not recall downloaded files or messages sent outside the app.

## Reviewer access (D22)

Referrers see the case and the selected PDF only while the case stage is
active, their original disclosure authorizes it and no deadline has passed.
This applies to both referrers regardless of which participant ends the case.
A null deadline alone grants no access.

## Confirmed invitations and outcomes (D24)

A valid invitation previews only sender name, target company and requested role. The invited professional claims once
in seven days. The owner verifies the accepted connection and submits the
referral under existing capacity, disclosure and consent checks. The candidate
sees future interviews in Needs you. Referrers receive a result-only notice
on hire, rejection or closure. No case access is restored. HR priority can
be set at acceptance and changed under Connections. No private recruiting
notes are collected.

## D27 deadline recipients

| Waiting for | Who gets the warning |
|---|---|
| Initial acceptance or vouch | Referrer 1 |
| Consent to Referrer 2 or HR | Candidate |
| Second acceptance or routing | Referrer 2 |

One warning per stage in the last 24 hours. When already overdue, skip the
warning, record expiry at the deadline and notify the candidate once.
No HR review deadline is introduced. Holds still require a manual decision
unless an independent referral deadline expires. This covers submitted
referrals. A signup invitation does not itself create a referral.

## P17 definitions · D30–D33 supersede conflicting earlier examples

- For consent, show a private recipient as Another referrer or HR. The
  candidate can accept or decline the specific handoff, or grant bounded
  advance consent that explicitly covers hidden identities. The authenticated
  recipient remains fixed on the server. The two visibility choices are independent.
- HR reports include non-withdrawn cases delivered to this HR user at their
  authorized company in the selected local calendar interval. The counts
  reflect progress through now. Reviewed means screening, advancing or making
  a decision. A hold or follow-up by itself is insufficient. Shortlisted
  requires that specific action. Interviewed requires a completed interview
  confirmed by HR after its scheduled start. Repeat interviews count once.
  Offers alone do not imply attendance. Hire conversion is hires divided by
  received. Average elapsed time uses recorded hire and delivery timestamps.
  A missing denominator displays a dash. No historical attendance is invented.
- A decision for credibility is a delivered hire or rejection. Administrative
  closes, withdrawals, declines and open cases do not determine hiring rates.
  Count both referrers on accepted two-hop routes. Screening success means a
  shortlist or progression to interview, offer or hire. Interview credit uses confirmed attendance or a no-show followed by an
  offer. No-show alone earns no credit. HR attendance totals use only confirmed attendance. Reliability considers each initial request
  actually shared with that referrer. Acceptance or decline before the
  deadline earns credit. A timeout without an answer is a miss. Pending and
  withdrawn unanswered requests are excluded. A later handoff timeout does
  not erase a timely answer.
- Use aggregate participation rates as priors. For each rate use
  (successes + 5 × prior) / (observations + 5). Sum 20 × screening,
  20 × attendance, 10 × hires and 30 × reliability. Both 10-point verification
  components remain zero until trustworthy verification exists. Current
  maximum 80. No individual score until 5 decisions from 3
  distinct candidates. No scores for candidates or referrers to retrieve.
- HR rank equals 17.5 × (priority − 1) + 0.3 × credibility, rounded to two
  decimals. Ties use newest delivery then ID. New entries use
  mean eligible credibility, falling back to weighted platform rates if
  there are no eligible scores. Empty platform rates start at zero.
  Unconnected discovery excludes pending invitations and existing connections.
  Only the owner sees rank and priority. Ordering never determines access,
  consent, rejection or any automatic hiring decision.

## P19 amendment · D36

All members can find new connections by name or username. HR can see
all eligible professional credibility scores, including formerly hidden
ones. New professionals retain the neutral baseline. An HR member may
choose a private priority on invitation or acceptance and edit it later.
