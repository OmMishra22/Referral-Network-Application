# Owner interventions

Retrospective from handover §26. Earlier session dates and commit references are unavailable.

## 1. Withdrawal reservation.

Previous Codex proposal:

Retain the six-month company reservation even after withdrawal to
discourage duplicate attempts.

Owner decision:

Withdrawal must release the reservation.

Final requirement:

Revoke access and release the reservation.

## 2. Accepted but unfinished invitation expiry.

Previous Codex proposal:

Seven days to complete an accepted unfinished referral draft.

Owner decision:

Give the applicant one reminder option and expire after ten days of
inactivity.

Final requirement:

Implement the ten-day inactivity rule.

## 3. Referral limits.

Initial ambiguity:

Five candidates globally per role or per referrer.

Owner decision:

Five candidates per role per referrer.

## 4. Connection eligibility.

Owner clarified the complete accepted connection chain for direct
and two-hop referrals, including the connection between candidate and
first referrer.

## 5. HR priority.

Owner clarified that priority belongs to the referrer, not the
individual referral case.

## 6. Duplicate reservation timing.

Owner confirmed that the reservation begins when the application
actually reaches HR.

## 7. Hosting.

Owner confirmed a ₹0 monthly hosting budget.

## 8. Demo environment.

Owner confirmed that judges must be able to use every role with
sample data only.

## 9. Development workflow.

Owner requested organized repository documentation, meaningful
GitHub pushes, multiple development branches and future CI/CD
automation.

## 10. React and portfolio experience

After the initial Thymeleaf implementation, the owner prioritized learning React
and demonstrating full-stack skills. The revised recommendation retained the Java
backend and moved the three views to React while the migration was small. The
owner approved that change and delegated routine Git integration.

## 11. Decisions over decorative metrics

The owner asked for an actionable dashboard and a preview usable alongside
development. The owner explicitly approved private, persistent synthetic profiles
for both sample accounts. The resulting demo keeps pending actions, counterparts
and deadlines visible. Its synthetic case transitions are separate from saved data.

## 12. Reports for both audiences

The owner requested filtered daily, weekly and monthly reports and approved
private completion history. The signed-in view reports only supported account
writes. The walkthrough illustrates referral actions using synthetic data.

## 13. Route selection, holds and hosting

The owner specified that a candidate starts with the first referrer alone.
After considering automatic rejection, the owner chose manual review when a
hold ends. The owner requested private preview access and deferred public hosting.

## 14. Feedback build and signup

The owner approved a public fictional walkthrough on Vercel and requested
both self-registration and invitations. Public member hosting remains outside
that decision.

## 15. Hosted app and effort tracking

The owner connected referral-network-application and requested private testing
of implemented account features through Vercel. A standalone walkthrough was
insufficient. The owner also requested explicit effort tracking after finding
that earlier sessions did not report the selected setting.

## P9 · Member pilot

The owner tested on Windows and asked for an Inbox after activity, two account
types, easier onboarding and named consent after the referrer proposes HR.
They confirmed D18, private contact fields, PDF snapshots, recovery codes and
that only Vercel is connected. They will pull develop for local feedback.

## P10 · HR access and notifications

The owner found the SQL approval gap while testing two local accounts.
They chose a dedicated admin, additional admins with selected permissions,
last-admin protection and a private bell with local Mailpit delivery. They
requested the demo Inbox layout for real cases and suggested SecurePay Core
as a reference for sign-in, permission checks and notification delivery.

## P11 · Protect final decisions and share a reachable contact

The owner caught the withdrawal and duplicate-request gaps, asked to lead
with candidate names, and required reversible connections and searchable
choices. They chose to block disconnection while a referral still needs it
and to freeze the approved address for the named HR member. See D20.

## P12 · Review access and simpler participation

The owner requested full professional review of submitted materials,
including the selected PDF, and two consent modes. They chose to count
Referrer 2 at acceptance and apply the reverse block to both. They approved
member name and username discovery, a separate judge database, temporary
private access and a checked promotion to main. D21 records the boundaries.

## P13 · Owner security review and HR workflow

The owner identified continued access after a decline cleared the deadline
and requested a download regression test. They approved default priority 3,
newest delivery on ties, participant history retained by the withdrawing
candidate, and screening through hire with interview times and daily tasks.
They confirmed Mailpit delivery locally and reported the Vercel fallback.

## P14 · Trust and data minimization

The owner prioritized trusted referrals over general hiring software.
They chose a seven-day link and candidate confirmation, result-only notices,
owner-private ranking in connections, no recruiter notes, five failures in
15 minutes with a temporary lock and separate source cap, and fail-closed
local ClamAV. The owner flagged India's phased DPDP implementation for review.

## P15 · AWS operation and deadline decisions

Om provisioned the EC2 instance and EBS mount, ran Compose and systemd,
corrected DNS, configured Caddy and fixed the Vercel Preview scope. He tested
registration, login and persistence after a Java restart, inspected the
MySQL mount and copied a compressed backup off-host. These are owner actions
reported in his 30 December handoff. He chose one automatic warning per
deadline and candidate expiry notices, then approved preparing V15 in
GitHub while deferring the actual EC2 rollout.

## P16 · Local accounts and AWS boundaries · 2026-12-30 UTC

The owner requested scenario coverage without repeated registration and
explicitly excluded AWS from the dummy data. The owner approved a local admin
using the shared test password and chose a disabled GitHub Actions workflow
with OIDC and Systems Manager. Codex isolated the database and generated a
machine-local password to keep usable credentials out of Git and evidence.
The owner previously reported testing the manually hosted application.
That is separate from validating this new deployment workflow.

## P17 · Ranking, reporting and privacy

The owner designed the S/I/H/R/V weights, five-observation smoothing,
minimum history, priority scaling, discovery split and 70/30 weighting.
They corrected the initial global HR privacy interpretation. Each forwarding
referrer controls the next recipient's visibility to the candidate. The owner
approved separate attendance confirmation and counting both accepted
referrers, including timely declines for reliability. They chose High effort.
Codex kept unverified bonuses at zero and distinguished delivery cohorts
from task activity and from personal scoring.

## P18 · Owner defined the judging and trust boundaries

The owner supplied the challenge wording, confirmed workshop attendance on
27 December and placed the earlier handover within the month. They prohibited
AWS changes and supplied four market references. They chose labels with an
explanation of real verification over simulating stored checks. This kept
the existing rules intact. The year follows the Git timeline. Exact cutoff
and independent rights review remain open.

## P19 · The owner reviewed the connection experience

The owner identified excess scrolling, redundant HR directories and inconsistent
name matching. They chose ten visible results, one numeric priority field,
priority at invitation and acceptance, universal discovery and explicit HR
access to previously private eligible scores. They switched effort to Medium.

## P20 · Owner corrections before submission

The owner confirmed a switch from Medium to High and asked for effort
tracking at every change. They identified the candidate alert, long approval
scroll, redundant names and missing context in invitations and outcomes.
They authorized the four-field referrer list and three-field signed-in link
preview, including a forwarding warning. They allowed an offer after a
no-show with interview credit. HR attendance remains factual. They approved
30-second score reuse with local invalidation and live private priorities.

For the M2 and M3 rehearsal, the owner audited the exit criteria, identified
the missing second candidate in the rehearsal script, chose approved HR
membership for fictional cases and requested one-click judge sign-in. The
owner selected GPT-6.2 Astra with Medium effort.

The owner requested two or three staged releases, supplied the input-border contrast
measurements and specified that HR should see an earned score for a judge
referrer. The owner confirmed High effort for the first batch.
