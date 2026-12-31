# Resume here

## P20 · Guided demo and performance

Use the top-level Connections tab and the three independent guide examples. Rebuild both React and Java locally. D37–D38 govern the outcome list, attendance and 30-second score snapshot. The AWS freeze still applies. See the [review](security.md) and [performance results](competition/evidence-pack.md).

## P19 · Compact connections

See D36 for universal HR discovery, search and private priority. Rebuild both client and Java locally. AWS remains frozen on older code. See the [benchmark](competition/evidence-pack.md) before changing scoring infrastructure.

The owner confirmed private sign-in on the [AWS pilot](deployment.md#aws-pilot). The public site remains a walkthrough. The [React decision](decisions.md) supersedes the original Thymeleaf choice.
The frontend is under `frontend/` and Spring Boot serves the compiled build. See the [local runbook](../README.md)
and [verification record](competition/codex-usage.md).

## P18 · Challenge readiness

AWS is frozen by owner instruction, including manual deployment and the
private relay. The earlier rollout instructions are historical while frozen.
Read [the checklist](competition/challenge.md) for remaining eligibility
questions and [verification](verification.md) for the distinction between
pilot access and employer checks. Only the fictional walkthrough shows
dated examples. Keep verification points at zero. Next rehearse the local
judge setup and complete the authorship and rights review.

## Current scope

- GitHub Actions verifies PRs and pushes to develop and main. Vercel updates the UI. EC2 Java releases still require a separate rollout.
- The walkthrough supports an initial request, selectable routes, negative
  decisions, temporary holds, mock invites and chart printing. It cannot send
  a referral or an invitation between accounts.
- React 19, TypeScript, Vite, Tailwind CSS and Lucide icons. Use Node 24 and npm.
- JDK 21, Boot 4.2.1, Maven 3.9.11, MVC, Spring Security, validation,
  JPA, Flyway and MySQL 8.4 worked together locally. Docker runs the database.
- Reports show new profile edits and HR posts by account. V3 has no historical backfill.
  The offline walkthrough opens Reports with synthetic actions. Select Inbox to try the flow.
- Private profiles persist in MySQL. The [inbox simulation](design/dashboard.md) is separate.
- Two synthetic logins, company-scoped job role posting and recent titles, health check.
  The HR landing page points to the seeded company. Both roles can edit their own sample profile. Demo accounts and sessions are in memory. Member credentials persist in MySQL.
- On this cloud machine the default Java installation supplied only a runtime.
  Use a full JDK 21. Maven needs a writable cache and the managed proxy where required.
  The session used a workspace JDK, Maven settings and cache outside Git.

## Member pilot and next checkpoint

[Try P9 locally](member-pilot.md) with a separate member database. The Inbox
appears after connection activity. Direct delivery uses adjacent acceptance,
a fixed disclosure, candidate consent and a six-month reservation. Recovery
codes and private PDF copies are stored separately from test mail.

The private AWS pilot supersedes the original Vercel-only setup. Google OAuth, public access and real-data readiness remain separate checks.
P10 adds separate administration, gated HR review and grants, a private bell,
local Mailpit delivery and the shared demo/member Inbox. See the
[Windows pilot setup](member-pilot.md).
Configure external infrastructure separately.

P11 resolves active-only withdrawal, duplicate requests, approved email,
connection cancellation and removal, searchable dropdowns and candidate
discovery. Back up before V11. Existing deliveries retain their original
consent scope. [Data and scaling](architecture/storage.md) describes the
local pilot. Kafka remains a design option.
For rollback, stop writes and restore the pre-V11 backup with its
matching build in isolation. Earlier builds lack the withdrawal fix.

P12 implements D21. Use [the judge guide](judge.md) or [the persistent pilot](member-pilot.md).
Back up before V12. Earlier builds do not understand new stages, so stop
writes and restore a matching pre-V12 backup in isolation for rollback.
The public walkthrough uses simulated transitions. The signed-in flow uses
Spring and MySQL. Mailpit is a separate local Compose and Spring opt-in.

P13 adds the [HR hiring desk](member-pilot.md#try-the-hiring-desk) and timeline.
Back up before V13. For rollback stop writes and restore a matching pre-V13
backup in isolation. Earlier builds retain the referrer access defect.
Next test deadline enforcement under concurrent decisions and plan reminders.

P14 covers confirmed referrer links, HR connection priority, candidate
interview tasks, outcome-only notices, authentication limits and ClamAV.
See [the local checklist](member-pilot.md#p14-testing). Back up MySQL before
V14. For rollback, stop writes and restore a matching backup in isolation.
Earlier builds lack these protections. Prioritize trusted referral handoffs,
expiry and reminder delivery. Before real data, complete the legal review,
verify scanner updates, and validate limits through a trusted hosted gateway.

P15 adds V15 and a background worker for the existing referral deadlines.
GitHub release and EC2 rollout are separate. Until the new JAR starts,
the pilot has its prior backend behavior. The scheduler processes existing
overdue cases too. Before rollout back up the pilot, confirm source and
artifact checksums, then follow the [recovery plan](deployment.md#updates-and-recovery).
Hosted notices use the bell. Real email remains disabled.

P16 delivers [local commands](windows-commands.txt), [scenario accounts](practice-accounts.txt)
and the [deployment preparation](../ops/aws/README.md). No AWS role, SSM
document, host marker or repository flag was configured. See the
[capability ledger](competition/capability-ledger.md) for the evidence protocol.

P17 shares the React screens with the in-memory walkthrough. The private
member API needs Java and V16. The current Vercel relay exposes the new
routes only under the pilot gate. AWS remains separate. See D30–D33 and
[practice accounts](practice-accounts.txt). Prioritize measuring the cost of
the aggregate scoring query before scaling.
