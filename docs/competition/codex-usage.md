# Codex activity log

## P0 · Prior planning · date unavailable

Source is the owner’s handover, sections 26 and 31. The earlier session compared
React with Thymeleaf, identified referral gaps and drafted a local plan.
[Owner corrections](human-interventions.md) changed the proposed behavior.
The plan was untracked when the workspace became unavailable. No prior commit or
independent test report was recovered.

## P1 · 2026-12-27 UTC by workspace clock · Milestone 1

Prompt excerpt — “First inspect the repository, then establish the persistent documentation,
AGENTS.md, PLANS.md, business decisions, GitHub workflow and Codex Evidence Pack.”

Codex used shell inspection, Git, PDF text extraction and structured editing to recover
the [plan](../../PLANS.md) and [policy](../business-rules.md) without replacing the initial
README. The PDF carries a later date than the workspace clock. Neither date establishes
the competition deadline.

- `git status -sb` showed clean work. `git ls-remote --heads origin` returned only main at bd408a1.
- `java -version` and `docker version` identified available tools. Maven Central supplied
  dependency metadata after Spring documentation access failed. See [limits](../progress.md).
- `python3 scripts/check_docs.py` detected four missing records and links to them during assembly.
  Added the progress record and evidence files. See the checkpoint below for final checks.
- No current-session product change, runtime test, screenshot, release or PR is claimed.

### P1 verification checkpoint

[Recovery commit](https://github.com/OmMishra22/Referral-Network-Application/commit/0abe4427e025ca202d886fb521187522314ada68)
added the planning records and local checker. After completing the four records,
`python3 scripts/check_docs.py` checked 23 Markdown files and relative file links.
`git diff --cached --check` returned zero with no whitespace errors.
After `git push -u origin docs/project-foundation`, `git ls-remote --heads origin`
matched the full recovery SHA on the topic branch. Main remained at bd408a1.

## P2 · 2026-12-28 UTC · Milestone 1

Owner prompt excerpt — “Yes we can continue wirth option A”. The owner also requested
the trade-offs. See [D10](../decisions.md) and the [implementation](https://github.com/OmMishra22/Referral-Network-Application/commit/36011fc2be402228af20536c78c276ab47019f59).
Codex used repository inspection, shell builds, Docker Compose, integration testing
and headless Chromium to check the choice against a real HR action.

- The default runtime lacked javac. A Temurin 21 JDK from the Docker image, a writable
  Maven cache and session proxy settings enabled compilation. Maven 3.9.11 was checksum verified.
- The policy test first failed to compile before RolePostingPolicy existed. Web tests
  then caught a missing roles template and a redirect pattern that did not match /login.
  Added the view and asserted the exact redirect.
- `./mvnw '-Dtest=*Test,*IT' verify` with session Maven settings passed all four tests
  with zero skips. Flyway applied V1 to empty MySQL 8.4. Tests included CSRF rejection,
  company boundaries, title validation and HTML escaping.
- Launched the packaged jar twice. Both /health checks returned UP. A session-only
  Chromium script at 360 px exercised the account form with keyboard input, posted a
  sample role, checked it after JVM restart, signed out and verified cross-company and
  professional denial. No horizontal overflow was observed on the checked pages.
- No hosted CI, public deployment, real accounts, full accessibility audit or load test.

## P3 · 2026-12-28 UTC · Milestone 1

Owner prompt — “Okay please go ahead with the updated tech stack and do the changes”.
[Decision D11](../decisions.md) records why the owner chose React over continuing
with server-rendered views. Codex used Git inspection to reconcile branches,
wrote API tests before adapting Spring Security and MVC, and built a typed UI
with a single same-origin deployment. See [402bbf4](https://github.com/OmMishra22/Referral-Network-Application/commit/402bbf43503ebac382fe6693d92822664a7d87bf).

- The four new API tests failed against the previous HTML endpoints. The replacement
  endpoints passed them. A further integration check covers the packaged UI entry point.
- `./scripts/verify.sh` with cloud Maven settings installed locked packages, type-checked
  TypeScript, built Vite assets and passed 7 Java tests (2 policy, 5 MySQL integration,
  zero skipped). Vite estimated initial JS at 75.26 kB gzip. The jar contained index.html
  and built JS/CSS without Thymeleaf. The documentation checker passed again with the
  new frontend README included (24 files).
- Session-only headless Chromium checks passed on the packaged application and Vite
  proxy. Exercised wrong password, account selection by keyboard, login, logout,
  cross-company and professional denials, 360 px layout, reduced motion and theme toggle.
  A posted title containing angle brackets rendered as text and survived a JVM restart.
- This evidence covers a local sample. No independent accessibility audit, production
  deployment, performance benchmark or complete referral journey is claimed.

## P4 · 2026-12-28 UTC · Milestone 1

Owner prompt excerpt — “Find all the pinpoints that a user in our application faces”.
Codex mapped the referral journey to the [coverage table](../design/dashboard.md).
The exercise used project requirements, not user research. Instead of filling the
signed-in workspace with invented events, the [implementation](https://github.com/OmMishra22/Referral-Network-Application/commit/bd6c0a1233018e27b339c51823241e948f33bfe9)
provides a distinct interactive sample. The owner approved MySQL profile storage.
See D12 in the [decision log](../decisions.md).

- Two profile tests failed without the endpoint. After implementing V2, Flyway
  applied both migrations on a separate MySQL instance. Maven Wrapper
  `'-Dtest=*Test,*IT' clean verify` passed nine tests, zero skipped. Tests cover
  session ownership, supplied owner names, anonymous access and CSRF.
- `npm --prefix frontend test` passed five scenario tests. The production build
  and type check passed. Vite estimated 77.89 kB gzip for initial JS plus 6.07 kB
  for the lazy walkthrough chunk.
- Session-only Chromium checks exercised consent, handoff, HR review, withdrawal,
  minimal preview, search, reset and one reminder. Checked 360 px and dark mode.
  Fixed a missing favicon after a browser console error. A second isolated app
  process verified profile persistence after restart, HR isolation, role search
  and a possible duplicate warning without touching the live tester’s profile.
- Opened the development app in cloud Chrome. Local file navigation was blocked
  by managed browser policy. The self-contained HTML walkthrough was tested via
  a temporary local server. No hosted preview or public deployment is claimed.
- Regression review found Spring's default warning included rejected field values.
  Added a generic 400 response for invalid request bodies. All nine Java tests
  passed again, including assertions on the error contract. The final test log
  contained no rejected values or sample validation strings.

## P5 · 2026-12-28 UTC · Milestone 1

Owner prompt excerpt — “monthly/weekly/daily reports based on the filtered data”.
The owner approved private task and timestamp history for both sample logins.
See [D13](../decisions.md) and the [implementation](https://github.com/OmMishra22/Referral-Network-Application/commit/14a290c93279d9d3a2f657139a49830cd1d6c4d3).

- Began with failing tests for the missing API and report logic. Corrected a
  calendar fixture that had used Sunday for the next Monday boundary.
- `TZ=America/New_York npm --prefix frontend test` passed nine tests including
  clock changes, leap days, grouped counts, selection and expiry. The TypeScript
  check and `npm --prefix frontend run build` passed. Vite estimated 81.54 kB
  gzip for initial JS and 6.06 kB for the dashboard chunk.
- Maven Wrapper `'-Dtest=*Test,*IT' clean verify` passed 11 tests with zero skipped
  on isolated MySQL, including forged owner, denied role post and unchanged
  profile cases. The packaged application preserved one new profile change
  for Professional and one post for HR across restarts in that test database.
- Session-only Chromium checks exercised the portable HTML over loopback HTTP,
  changing roles and periods, inbox and task filters, bar selection, CSV sums,
  reload, keyboard control and 360 px layout. No external assets were needed.
  Direct local file navigation remains restricted in managed Chrome.
- Verified both logins, the walkthrough and the health probe through Vite on
  port 5173. No hosted URL, public release or isolated judge accounts yet.

## P6 · 2026-12-28 UTC · Milestone 1

The owner reported a blocked loopback URL and requested a clearer README,
automated checks, realistic routing and visual exports. See [D14 and D15](../decisions.md).

- Restarted the existing database and packaged backend after the environment
  changed. Checked the UI and health response on the configured preview port
  with the assigned host. The owner must be signed in to use the preview.
- The [first CI run](https://github.com/OmMishra22/Referral-Network-Application/actions/runs/52301800275)
  passed for the workflow and README checkpoint. It used an ephemeral MySQL
  database, Java 21 and Node 24. Later changes trigger fresh checks.
- Wrote tests for the missing request flow and hold handling before implementing
  the [walkthrough](https://github.com/OmMishra22/Referral-Network-Application/commit/f1b2a040e7dffa73a9080b0cbdf11330a11fbbe0).
  Two hold tests failed before the hold logic existed.
  `TZ=America/New_York npm --prefix frontend test` passed all 13 tests.
  `npm --prefix frontend run build` passed type checking and bundling.
- Session-only Chromium checks exercised both routes, minimal intermediary
  visibility, the invite preview, hold, resume, HR rejection, shortlisting and
  360 px layout. Inspected a one-page PDF with both charts and selected interval.
  No real email, public deployment or signed-in referral delivery was attempted.

## P7 · 2026-12-28 UTC

The owner requested automatic feedback builds and professional onboarding.
Verified a clean build, two Compose installations on separate ports and volumes,
professional access denial and a profile remaining isolated after switching the
application from 85188e5 to 2017043 on schema V3. The extracted archive started
again and returned UP. This rollback covers the demo before member onboarding.
The static Vercel build produced index.html locally. Browser navigation and CLI
authentication failed before any project was linked.

Two registration tests initially failed with 401. After V4 and the members
profile, Maven clean verify with Test and IT selectors passed 13 tests.
Frontend tests passed 13 cases and TypeScript and Vite built the client.
Chromium exercised signup by link and direct signup in separate sessions,
private edits, HR denial, mail draft, logout and login at 360 px. No email
was sent. Hosted onboarding remains pending.

## P8 · 2026-12-28 UTC

Owner requested a full private test deployment and explicit effort tracking.
GitHub reported a successful Vercel build of ddc030f. Its configuration
generated the single-file walkthrough. The project dashboard could not be
opened by the cloud browser. A Git status alone cannot establish backend access.

P8 used GPT-6 with Medium effort confirmed by the owner. The deployment test
failed on the original walkthrough output. The new frontend suite passed 16
tests. Email tests first returned 403. The initial Google configuration lacked
the Boot client registration bean. Using the Boot OAuth2 client starter and
adding the authenticated mailbox routes produced 16 passing Java tests with
Maven clean verify. A local relay test exercised direct access denial, secure
cookies, registration, login, HR denial and logout. Chromium tested the local
mailbox and isolated sessions. Google redirect and subject mapping were tested
without a live Google authorization. Vercel reported the branch build ready.
Network policy blocked the preview probe. The initial local container build
failed to download Maven, so the build now uses an official Maven image and CI.

### Windows build follow-up

The owner reported TS1261 and TS1149. A case-insensitive module-name test failed before renaming Reports.tsx to ReportPanel.tsx. All 17 frontend tests and the Vite build passed on Linux. Native Windows verification remains pending. Maven Central also had separate DNS and connection failures on the owner’s machine.

## P9 · Direct member pilot

GPT-6, Medium per the owner's session selection. The first connection test
returned 403 and the first proxy test returned 404. A missing JSON boolean
initially prevented requests without documents. The final API uses an optional
revision to identify the exact uploaded PDF. MockMvc with MySQL checked the
consent gate, deadlines, withdrawal, profile access, recovery and quota.
Chromium ran three separate mobile sessions against the packaged app. The
local relay test ran against the hosted Spring profile on loopback. Live
OAuth and external hosting remain unverified.

## P10 · HR administration, shared Inbox and test mail

Reviewed the SecurePay Core login, member and staff bells, permission
authorities, outbox publisher, SMTP dispatcher and Compose configuration at
revision 473b073526f670635f9f33c0150535037c05b8a6. Adapted the patterns to
the existing session-based application. The same InboxBoard renders sample
and authorized data, with distinct commands and data sources.

The initial admin test found a missing pilot_admin table. The proxy route
test returned 404 until the specific methods were listed. The first live
Inbox filter test caught missing owner names. The final build passed all
24 Java and 22 frontend tests, including the authorization and Inbox checks.
Used local MySQL, Chromium with isolated sessions and a loopback Mailpit
container. A second launch omitted the bootstrap password. Native Windows
execution and external delivery remain untested.

## P11 · Referral integrity and candidate discovery

The owner identified a withdrawal bypass and the repeated-request quota
fixture. Codex reproduced six failures in NetworkIT before changing the API.
Changes cover guarded state transitions, normalized duplicate detection,
consent-bound contact sharing, reversible connections and searchable controls.
D20 records the owner's choices. Retained MySQL transactions and documented
Kafka as a future option. No infrastructure or dependency change.

Used Java 21, MySQL 8.4, Node 24 and Chromium. The first browser assertion for
email matched both the invitation link and HR link. Scoping it to the case
dialog verified the intended disclosure. See the evidence pack for results.

## P12 · Routing and release

Codex reproduced missing withdrawal notifications and missing reviewer
access, implemented bounded two-hop consent, and added directory pagination,
a dedicated Profile and Inbox filters. Legacy requests initially returned
400 because new primitive flags were absent. Nullable flags now opt in only
on explicit true. Validated role access with MySQL and separate Chromium
sessions. Mailpit captured generic withdrawal messages. A Compose project
name inherited from local tooling collided with the judge port during setup.
Using an explicit judge project isolated the service. No live credentials
or personal preview URL are committed.

## P13 · Recruitment desk

Reproduced the reported disclosure with synthetic cases. A previously valid
PDF download returned 200 after a terminal action. Applied the same active
stage list to reviewer reads, files, history and open-case accounting.
Added a separate authenticated HR queue and private tools, then tested the
candidate view after hiring. See D22–D23 for the owner decisions and
[the evidence](evidence-pack.md) for verification and limitations.

## P14 · Referral trust

The first candidate test reproduced Waiting instead of Needs you. Changed
ordering before pagination and added a scheduled interview task. Exercised
the invitation across two browser sessions and HR settings at acceptance
and after connection. Verified the single-use link cannot substitute for
candidate approval. Added persisted abuse controls, local PDF scanning and
role-specific tests. The cloud scanner ran with bundled definitions after
update failures. Official legal sources were unreachable from this network.

## P15 · Pilot and deadlines

Cross-checked the owner-supplied AWS handoff against the repository,
Preview relay, hosted gate, Maven wrapper and GitHub CI. Documented
owner-executed setup separately from this session's implementation and
local checks. No external assistant model or effort is inferred. Added a
read-only status script, isolated restore rehearsal, tests for D27,
scheduled deadline processing, generic notices and candidate history.

## P16 · Local test scenarios and release preparation · 2026-12-30 UTC

The owner asked to “keep each and every evidence for the competition” and
“Make shared password for all of them as this is only for testing purpose”.
The requested Windows routine included pulling changes, backing up MySQL,
building and restarting. Codex inspected the existing judge flow, wrote
isolation checks before implementing fixtures and exercised sign-in against
a temporary Docker database. An early login failed during initialization.
The launcher now signals readiness after the seed transaction completes.
The [capability ledger](capability-ledger.md) records the tools and decision
trail. See [model selections](model-decisions.md) and [results](evidence-pack.md).

## P17 · Trusted referral outcomes · 2026-12-31 UTC

The owner requested a “highlighted message in the bell and inbox”, result
summaries, priority filtering, recruiting reports, optional identity hiding,
a synchronized walkthrough and a smoothed credibility score. The owner
changed reasoning effort to High for design accuracy. Codex inspected the
network API and event history, wrote failing tests, implemented the shared
React screens and server rules and exercised synthetic requests, MySQL and
Chromium. [Decision log](../decisions.md) · [Capabilities](capability-ledger.md)
· [Verification](evidence-pack.md). The earlier model history edit from main
was merged before adding P17. No inferred historical effort levels.

## P18 · Challenge review and verification explanations

Compared the owner-supplied text with repository history, tests and CI.
Mapped all eight stages to artifacts and added a CI packaging check for a
standalone fictional release. Recorded the AWS freeze in instructions and
enforced it in the deployment job. Implemented the owner's labels-only
choice in shared React screens. Checked keyboard operation, sample dates
and recipient masking. See the [ledger](capability-ledger.md), [model
selection](model-decisions.md) and [local results](evidence-pack.md).

## P19 · Compact connections

Inspected SQL, role boundaries and fictional data paths. Added test coverage
for partial names, invite priority, disclosure and paging. Measured ranked
search and isolated score aggregation. Checked the synthetic workflow with
Chromium. See D36 and the P19 benchmark in the evidence pack.

## P20 · Performance, security review and submission flow

Owner objective on 31 December 2026 — “performance optimization, concurrent
load testing and security review” alongside the hiring and mobile refinements.
Rehearsed the three guide examples and measured the position of the consent
action before and after scrolling. Compared authenticated local HTTP reads
using the prior and revised JARs. Linked the checks to D37–D38. See
[results](evidence-pack.md) and [security review](../security.md).

### P20 documentation follow-up

Owner requested a concise, compelling account of the measured latency gains
and confirmed GPT-6 Astra with Light effort. Added exact p95 reductions,
the caching and query changes, live authorization safeguards and existing
regression evidence. Used shell and Git for documentation only. No new
benchmark, application change or AWS operation.

## M2 and M3 release rehearsal

The owner identified missing acceptance evidence and requested passwordless
judge access. Codex built the main release in a fresh checkout, exercised
the local services, added focused regressions and rehearsed the updated
judge build. See the [criterion-by-criterion results](m2-m3.md).

## Judge history and dashboard labels

The owner supplied the improvements and requested staged delivery. Codex
grouped them into three batches, inspected the eligibility query and built
a fictional history for one referrer in the isolated judge database. The
browser rehearsal checks the HR connection list and mobile referral controls.

The owner found a discrepancy between the local judge result and the Vercel
walkthrough and supplied four mobile screen designs for Batch 3. With
owner-confirmed High effort, Codex traced the two data sources, corrected
the fictional fixture, exercised the production React build in Chromium and
recorded the design references in PLANS.md.
