# Resume here

Milestone 1 is complete for isolated local use. The owner could not access the cloud portal. The [React decision](decisions.md) supersedes the original Thymeleaf choice.
The frontend is under `frontend/` and Spring Boot serves the compiled build. See the [local runbook](../README.md)
and [verification record](competition/codex-usage.md).

## Current scope

- GitHub Actions verifies PRs and pushes to develop and main. The private
  cloud preview requires running services. Private account testing via Vercel requires the protected API host.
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
  The HR landing page points to the seeded company. Both roles can edit their own sample profile. Accounts and sessions are in memory.
- On this cloud machine the default Java installation supplied only a runtime.
  Use a full JDK 21. Maven needs a writable cache and the managed proxy where required.
  The session used a workspace JDK, Maven settings and cache outside Git.

## Member pilot and next checkpoint

[Try P9 locally](member-pilot.md) with a separate member database. The Inbox
appears after connection activity. Direct delivery uses adjacent acceptance,
a fixed disclosure, candidate consent and a six-month reservation. Recovery
codes and private PDF copies are stored separately from test mail.

Only Vercel is connected. Verify an approved zero-cost host, persistent MySQL,
Google OAuth credentials and private proxy access before real onboarding.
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
