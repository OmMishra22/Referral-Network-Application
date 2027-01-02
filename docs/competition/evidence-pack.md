# Codex Evidence Pack

[Capability ledger](capability-ledger.md) · [Owner decisions](../decisions.md) · [Release history](../../CHANGELOG.md)

Start with the [eight challenge stages and submission checks](challenge.md).
The owner provided the One-Month Challenge instructions at P18. The earlier
planning document suggested the following weights. The supplied challenge
text does not assign these points. Do not use them as an official grade.

| Criterion | Points | Evidence to inspect |
|---|---:|---|
| Lifecycle coverage and depth | 30 | [Plan](../../PLANS.md), [progress](../progress.md), [verification](../testing.md) |
| Codex capability use and fit | 25 | [Activity log](codex-usage.md) |
| Model and reasoning-effort discipline | 20 | [Model records](model-decisions.md) |
| Working result and engineering craft | 15 | [Release checklist](../deployment.md), [demo rehearsal](demo-script.md), [runnable release](challenge.md) |
| Problem worth solving and originality | 10 | [Product](../../README.md), [owner interventions](human-interventions.md) |

Submission needs a public repository with genuine history and AGENTS.md, this pack
with stage and model evidence, and a working URL or runnable release. The repository is public. See the checklist for release evidence, eligibility and remaining limits. Submission is separate.

## Evidence protocol

For each milestone append dated entries with objective, prompt excerpt, capability,
visible model and effort, selection rationale, alternatives, result, human correction,
files, commit or PR, command, observed output, failure and fix, limitations and
sanitized demo references. Use synthetic examples. Never reconstruct unavailable settings.
Link actual test reports, review, debugging, integration, performance, deployment and
final evaluation as they occur. A planned test is not evidence of execution.

## P2 · First runnable local checkpoint

[Option A trade-offs](../decisions.md) and [execution results](codex-usage.md)
cover the approved stack, first migration, role posting and access denials.
The [local runbook](../../README.md) reproduces this limited sample workflow.

## P3 · React migration

[Implementation](https://github.com/OmMishra22/Referral-Network-Application/commit/402bbf43503ebac382fe6693d92822664a7d87bf)
and [verification record](codex-usage.md) cover the UI migration, session API
and packaged application. See [owner feedback](human-interventions.md) and the
[React walkthrough](../../frontend/README.md) for the learning objective.

## P4 · Dashboard and private profile checkpoint

[Dashboard coverage](../design/dashboard.md) maps user problems to actions and
separates working database operations from the browser-only simulation.
See [implementation](https://github.com/OmMishra22/Referral-Network-Application/commit/bd6c0a1233018e27b339c51823241e948f33bfe9)
and [test evidence](codex-usage.md). Reproduce the walkthrough with the
[README](../../README.md).

## P5 · Filtered task reports

[Implementation](https://github.com/OmMishra22/Referral-Network-Application/commit/14a290c93279d9d3a2f657139a49830cd1d6c4d3)
and [verification](codex-usage.md) cover account isolation, task recording and
interactive charts. Follow the [test steps](../testing.md) to compare a filtered
CSV with the visible breakdown and verify restart persistence.

## P6 · Private preview, continuous integration and route selection

Read the [verification workflow](../../.github/workflows/verify.yml),
[route changes](https://github.com/OmMishra22/Referral-Network-Application/commit/f1b2a040e7dffa73a9080b0cbdf11330a11fbbe0)
and [test evidence](codex-usage.md). The [README](../../README.md) separates
the runnable sample backend from the browser simulation.

## P7 · Isolated local release and professional onboarding

[Packaging](https://github.com/OmMishra22/Referral-Network-Application/commit/92a1a3e)
and [member pilot](https://github.com/OmMishra22/Referral-Network-Application/commit/1743fd33a063a62a1eb2b54e7aee36f0c2bdf823)
are covered in the [verification record](codex-usage.md). The portal denied
the owner access. Vercel deployment is pending.

## P8 · Deployment and onboarding

The [model record](model-decisions.md) now accompanies each new activity entry.
The documentation check fails for missing rows, blank selection evidence and
reused placeholder values. The [initial Vercel deployment](https://vercel.com/ommishra22/referral-network-application/GYHV3hr5H4KXgtGZd2Ehhtq2mLkC)
was reported by GitHub for the walkthrough only.

## P9 · Member pilot

- [Repeat the three-session flow](../member-pilot.md). Test fixtures are fictional.
- [Network integration tests](../../src/test/java/com/referralnetwork/identity/NetworkIT.java)
  and [recovery tests](../../src/test/java/com/referralnetwork/identity/RegistrationIT.java)
  cover access boundaries. Local results were 19 frontend tests and 22 Java tests
  with zero failures. The React production build included TypeScript checking.
- Eight simultaneous HTTP requests to one referrer produced five successes
  and three 429 responses. Five approvals at the same company produced one
  delivery and four 409 responses. Withdrawing a losing case preserved the
  winning reservation. These were local concurrency exercises outside CI.
- Browser checks used 360 px Chromium, three isolated sessions, password
  recovery, a synthetic PDF, operator approval SQL, connection acceptance,
  a tracked role, a named proposal, consent, PDF download, shortlist and
  withdrawal. Native Windows and external OAuth were not exercised.

## P10 · Delegated HR review and test notifications

- [Admin integration checks](../../src/test/java/com/referralnetwork/identity/AdminIT.java)
  exercise temporary login, request versions, independent grants, session
  invalidation, audit and member isolation. [Network tests](../../src/test/java/com/referralnetwork/identity/NetworkIT.java)
  check disclosure and notice withdrawal.
- [Member Inbox checks](../../frontend/tests/memberInbox.test.mjs) cover
  perspectives, holds, sorting and search. Browser checks exercised the
  login, shared board, action modal and a 360 px member view.
- Follow [local setup](../member-pilot.md). On a fresh database the owner
  delegated review, the reviewer replaced a temporary password and approved a
  request, and the member received a notice and signed in as HR. Mailpit
  captured welcome, test verification and approval email. No external
  provider received mail. The owner signed in again without the seed variable.

## P11 · Active cases, approved contact and search

- [D20](../decisions.md) and [Windows steps](../member-pilot.md) cover the
  decisions and reproduction. [NetworkIT](../../src/test/java/com/referralnetwork/identity/NetworkIT.java)
  first reported six failures in eight tests against the previous behavior.
  The final suite covers stale consent, later edits, sender-only cancellation,
  guarded disconnection, rejection, closure, expiry and cross-page search.
- Local MySQL with V11, Maven `-Dtest='*Test,*IT' clean verify` passed 28
  tests. `npm --prefix frontend test` passed 22. The production build with
  TypeScript, offline walkthrough and local hosted-profile proxy checks passed.
- Concurrent HTTP experiment with synthetic accounts and one referrer.
  Eight equivalent titles produced one success and seven conflicts. After
  withdrawal, eight distinct titles produced five successes and three quota
  responses. Five concurrent approvals produced one delivery. Withdrawing
  a losing case preserved the winner.
- Chromium verified the packaged member Inbox at 360 px, name filtering,
  selection by keyboard and mouse, distinct conflict messages, the exact
  address before approval, recipient-only contact and no withdrawal after
  rejection. These were local checks. Production traffic, Windows and live
  external delivery were outside this run.

## P12 · Isolated judge flow and multi-party authorization

- [NetworkIT](../../src/test/java/com/referralnetwork/identity/NetworkIT.java)
  initially found an old connection notice in place of a withdrawal. Additional
  tests reproduced missing discovery and professional PDF access. Final tests
  cover both consent modes, no premature access, slot timing, blocked reverse
  requests, restricted email, immutable snapshots and revocation.
- MySQL 8.4 and Java 21, Maven clean verify with *Test and *IT passed 32 tests.
  Node 24 frontend tests passed 23. Production TypeScript and Vite build passed.
- Four separate 360 px Chromium sessions completed stepwise and advance
  two-hop delivery followed by withdrawal. Profile edits, navigation and
  prefix suggestions were exercised. A direct withdrawal produced two
  generic Mailpit messages. An ineligible domain was skipped.
- [Reproduce with the isolated judge setup](../judge.md). No public backend
  deployment, production load test or native Windows run is claimed.

## P13 · Recruitment desk and access regression

- Java 21, MySQL 8.4, Maven `-Dtest=*Test,*IT clean verify` passed 38 tests.
  NetworkIT checks first and second decline, HR rejection and close,
  denial of previously available PDF downloads, timeline permissions,
  owner-specific ordering, ties and recruitment transitions.
- Node 24, `npm --prefix frontend test` passed 25 tests. The frontend
  build (including TypeScript) and offline walkthrough build succeeded.
- Local hosted proxy smoke passed signup, login, profile, HR denial and
  logout. Chromium at 360 px with reduced motion exercised a synthetic
  delivery, priority 5, overdue filter, screening, interview, offer, hire,
  candidate history and removal from the referrer's list.
- [Reproduce locally](../member-pilot.md#try-the-hiring-desk). No historical
  backfill, calendar integration or live external API verification claimed.

## P14 · Trusted referral handoff

- [Reproduce with separate browser profiles](../member-pilot.md#p14-testing).
  At 360 px, Chromium exercised link creation, registration, sign-in,
  claiming, connection review, final consent and receipt of the request.
  Also verified private priority at acceptance and later editing, and
  candidate interview visibility after rescheduling.
- Real local ClamAV accepted a fictional PDF through the app on upload and
  download. A separate INSTREAM probe detected the harmless EICAR signature.
  NetworkIT simulates 422 and 503 scan results and verifies the previous
  PDF revision remains intact. The network blocked signature refresh.
  No claim of current definitions or legal clearance.
- Final Java 21 and MySQL 8.4 run of Maven `-Dtest=*Test,*IT clean verify`
  passed 44 tests. The hosted proxy smoke test passed locally.
  `npm --prefix frontend test` passed 26 tests. TypeScript, production
  and standalone walkthrough builds passed.

## P15 · Private pilot and referral deadlines

**Owner-reported deployment, 30 December 2026, approximate IST.** The private
handoff documents EBS mounting at 16:03, healthy MySQL and ClamAV at 16:08,
tunnel registration at 16:27, login after Java restart at 16:38, health UP
and direct session 403 at 16:43, trusted HTTPS after Caddy setup, corrected
Preview redeployment at 17:24, successful private login at 17:31 and mount
and off-host dump confirmation by 17:35. Keep raw infrastructure evidence
private. A downloaded dump alone does not demonstrate recovery.

**Independent repository check.** [PR 23](https://github.com/OmMishra22/Referral-Network-Application/pull/23)
and [successful main CI](https://github.com/OmMishra22/Referral-Network-Application/actions/runs/52539199980)
match the reported reference revision cb5d15e. The exact VM revision, loaded
artifact and fresh backup verification are still pending. See the redacted
[runbook](../deployment.md#aws-pilot) and [acceptance list](../testing.md#private-cloud-acceptance).

**Local recovery checks.** A disposable, network-disabled MySQL 8.4 instance
restored a trusted synthetic dump at V14, then a second rehearsal at V15 used
the owner's dump format. Both returned 89 members, 51 cases, 840139 résumé
bytes and zero case PDF bytes. A bad SHA-256 failed before container startup.
No AWS backup or production records were used. The EC2 status script has not
been run on the host.

**Local release checks.** Java 21, Maven `-Dtest=*Test,*IT clean verify`
and MySQL 8.4 passed 47 tests. Node 24 `npm --prefix frontend test`
passed 26 tests. TypeScript, production and standalone builds passed.
The local hosted gate and proxy passed signup, sign-in, secure session,
profile access, HR denial and logout checks. These checks do not exercise EC2.

## P16 · Repeatable local review and release checks · 2026-12-30 UTC

- [Owner decisions](human-interventions.md) · [Capabilities and tools](capability-ledger.md) · [Model record](model-decisions.md)
- [Windows commands](../windows-commands.txt) · [Scenario index](../practice-accounts.txt) · [AWS activation gates](../../ops/aws/README.md)
- The initial practice check failed to compile without PracticeAccounts.
  The operations check failed before the deployment workflow existed.
  After implementation, Maven clean verify with the Test and IT suites
  passed 48 Java tests with no skips. npm test passed 28 tests. The React
  production build and hosted session, proxy and HR denial smoke checks passed.
  Running python3 scripts/ci-evidence.py verified the release JAR excludes
  the fixture class. CI records the JAR hash for each build.
- On Linux with Java 21 and Docker, all 29 credentials authenticated. Restart
  preserved 28 members, 19 referrals and 70 history events. Rechecked admin,
  professional and HR sign-in after restart. Verified a compressed backup
  and checksum against disposable MySQL. Native Windows remains untested.
- bash scripts/test-pilot-deploy.sh simulated healthy deployment, failed
  backup, binary rollback and migration mismatch. No live AWS rollout.
- With Python 3.11+ and authenticated GitHub CLI, run
  `python3 scripts/competition-pack.py ../competition-P16.zip` from the
  committed repository. Choose a new output name for each export. Open
  START-HERE.md for exact Git references, merged PRs and available Actions
  results. Preserve earlier exports. Do not attach login files or raw backups.

## P17 · Referral outcomes and reporting · 2026-12-31 UTC

- [Owner input](human-interventions.md) · [Model](model-decisions.md) · [Capabilities](capability-ledger.md) · [D30–33](../decisions.md)
- With the isolated MySQL test environment, Maven `-Dtest=*Test,*IT clean verify` ran 50 Java tests, zero failures, errors or skips. Covered both privacy flags, stepwise and advance consent, masked history after withdrawal, duplicate attendance, other HR denial, opt-out, three-candidate minimum, repeated events and smoothing. A local hosted-profile smoke checked the private proxy, secure session, login and HR denial. `python3 scripts/ci-evidence.py` checked seeder exclusion.
- `npm --prefix frontend test` passed 31 tests. `npm --prefix frontend run build` passed TypeScript and Vite. `npm --prefix frontend run walkthrough` built the standalone bundle. No separate lint command is configured.
- A fresh practice database accepted all 29 logins. The seeded HR report counted 12 deliveries, 10 reviews, 5 shortlists, 1 confirmed interview, 1 hire and 4 rejections. Inspected masked HR and second-referrer responses. Synthetic time to hire is not a performance measurement.
- Chromium blocked file navigation. Loaded the generated HTML into an isolated test page at 360 and 1250 px with reduced motion. Verified consent, Escape, summaries, rank, priority search, discovery, reports and no member requests. At 360 px confirmed the offer, candidate hire banner and bell, result increment and removal from the referrer's case list.
- Direct HTTPS checks of the production domain returned a workspace proxy 403. Use the GitHub deployment status separately. No live AWS change, verification provider, load test, representative fairness study or public availability claim.

## P18 · Local checks on 31 December 2026

See the [challenge mapping](challenge.md) for evidence and eligibility
limits. The owner confirmed workshop and handover timing. No submission
or live employer verification is claimed.

- `npm --prefix frontend test` passed 35 tests. Both `npm --prefix frontend run build`
  and `npm --prefix frontend run walkthrough` completed.
- Maven `-Dtest=*Test,*IT clean verify` passed 50 tests against local services
  without skips. `python3 scripts/ci-evidence.py` confirmed the practice
  account seeder was absent from the release JAR.
- `python3 scripts/challenge-release.py ../walkthrough.zip` packages a
  self-contained example. Local Chromium tested the extracted HTML in memory
  at 360 and 1250 pixels with reduced motion. Keyboard disclosure, masked
  consent, HR and candidate profiles and discovery passed. No external
  request was observed. The local Vite build used no API on #demo and
  recovered after one simulated session 503 at root.
- A limited pattern scan of 62 baseline commits and 573 file objects found
  no matches for selected key formats, credential URLs, long literal
  secrets, PAN/GST formats or sensitive file types. This cannot establish
  authorship, rights or absence of sensitive information.
- HTTP 403 responses prevented independent validation of the four market
  sources. [Research notes](../verification.md) distinguish owner findings
  and proposed checks. AWS deployment is blocked in source. No private
  endpoint was used for these checks.

## P19 · Compact network and local scale check

Run Maven with `-Dtest=SearchScaleIT -DmeasureSearch=true test` against
the isolated local test database. The test rolls back all synthetic rows.
It creates 10,000 profiles. The second phase adds 4,500 hiring decisions
across 900 referrers. Each measurement uses three warmups and 40 sequential
calls. The reported p95 is observation 38 sorted by duration.

| Local operation | p95 |
|---|---:|
| Ordinary name substring search | 5.73 ms |
| Ranked HR search before adding decision history | 94.68 ms |
| Ranked HR search after adding decision history | 142.06 ms |
| Score and baseline aggregation alone after seeding | 109.82 ms |

These are local service and JDBC measurements. No HTTP, network delay or
concurrent load was included. The directory fixture has sparse connections.
Do not add or subtract the independent percentiles. Next measure query plans,
concurrent HTTP latency and the cost of deep pages. Compare incremental
per-referrer statistics against the current query before storing anything.
Never share a cached final rank across HR users.

Maven `-Dtest=*Test,*IT clean verify` passed 52 tests. The practice seeder
was absent from the release JAR. Frontend test, build and walkthrough scripts
passed with 36 tests. Chromium ran the fictional invitation and acceptance
at 360 and 1250 pixels with no external requests. The shared UI uses
ten visible entries per page. Small bounded lists such as active referral
invites page locally. Reports aggregate the entire period. AWS is frozen.

## P20 · 31 December 2026

The owner requested concurrent HR measurements, a targeted security review
and a shorter judge walkthrough. See D37 and D38, the capability ledger
and the model record for the choices and owner-confirmed High setting.

### Reproducing the comparison

Build the earlier develop revision `d117b4e` and save its JAR outside the
checkout. Build this checkpoint and follow [the local prerequisites](../testing.md).
The comparison used the same disposable MySQL database for both JARs.

```bash
bash scripts/load/compare.sh ../before20.jar target/referral-network-0.1.0-SNAPSHOT.jar
```

| Search | Sessions | Before p50 / p95 (ms) | P20 p50 / p95 (ms) |
| --- | ---: | ---: | ---: |
| Connected | 1 | 68.4 / 85.6 | 29.6 / 52.0 |
| Discovery | 1 | 112.1 / 166.5 | 49.2 / 79.7 |
| Connected | 4 | 123.7 / 223.3 | 62.0 / 91.5 |
| Discovery | 4 | 138.6 / 179.4 | 67.7 / 89.7 |

The fixture added 10,000 fictional profiles, 500 connections, 4,500
decisions and 9,000 events. Each cell uses 40 warm HTTP requests over
loopback, 320 measured in total. Sessions shared one HR identity. The
client checked the ten returned entries and priority field visibility.
An early snapshot trial improved connected search but discovery regressed
during a concurrent build. We changed the discovery exclusion query and
retested both builds in sequence. Scores expire within 30 seconds and
local score changes invalidate after commit. Permissions, connections and
private priorities remain live. These figures cover a single first-page
query on synthetic data. Cold loads, deeper pages, write traffic, multiple
servers and internet latency need separate measurements.

### Checks and scope

- Maven `-Dtest=*Test,*IT clean verify` passed 54 tests with zero skips.
  `python3 scripts/ci-evidence.py` confirmed the local practice seeder
  was absent from the JAR. See [the review](../security.md) for boundaries.
  Tests covered outcome field limits for both referrers, access after
  closure, invite preview, offer gating, interview credit and score refresh.
- `npm --prefix frontend test` passed 37 tests. The production build and
  walkthrough bundle built successfully. Playwright in Chromium exercised
  the self-contained walkthrough at 360 and 1250 px with reduced motion,
  including the fixed approval action on scroll, three staged examples,
  report colors, Match rank, role-specific notices, outcomes and connections.
  The walkthrough made no network requests.
- No schema change, AWS operation or live member relay check. The local
  security review covers the changed paths. A production audit, mobile
  Lighthouse and sustained mixed-load testing remain open.

### Measured impact — faster HR search with preserved workflow safeguards

P20 cut the slowest measured HR searches by roughly half. Under four
concurrent sessions, connected-professional search p95 fell from **223.3 ms
to 91.5 ms**, a **59.0% reduction** and **131.8 ms saved per p95 request**.
Discovery p95 fell from **179.4 ms to 89.7 ms**, a **50.0% reduction**.
Both finished below 100 ms in this local warm benchmark.

The improvement came from reusing eligible credibility scores and the neutral
average for up to 30 seconds, plus reducing work in the discovery query.
Repeated searches avoid recalculating the same referral history. Local
decisions invalidate the snapshot after commit. Permissions, membership,
connections and private HR priorities are checked live for every search.

The optimization preserved the existing consent and referral rules. P20's
**54 Java tests and 37 frontend tests passed**, including score refresh,
outcome disclosure limits and access after closure. Browser checks covered
the referral walkthrough at mobile and desktop widths. These checks provide
regression evidence for the tested paths. The benchmark measures server
responses on synthetic local data, with no claim of equivalent production
latency or complete UI speedup. Cold refreshes and mixed writes remain to
be measured.

This follow-up records GPT-6 Astra with owner-confirmed Light effort.
The implementation and benchmark used the preceding High-effort checkpoint.

The [M2 and M3 acceptance map](m2-m3.md) links the 33 exit criteria to
the authenticated judge rehearsal, MySQL tests and local service checks.

## Judge history and mobile queue

On 2 January 2027 a fresh disposable MySQL judge setup displayed
“Credibility 52” in the HR Connections screen. The four-account Chromium
rehearsal took 17.7 seconds after sign-in. At 360 px the approval label fit
on one line, the queue displayed “Priority 3” and the Open cases count
aligned with the count below. The 37 frontend tests passed. The React
production build and Java package built successfully. Reproduce the
browser checks using the [judge release rehearsal](../judge.md).

### Public walkthrough score correction

The owner reported that clearing browser cache did not produce the judge
score at the Vercel URL. Chromium opened the previous Vite production build
at the local equivalent of `/#demo` and displayed “Credibility 60 · Rank
70.5” for Ben. The public walkthrough has separate fictional data. Its
corrected build displayed “Credibility 52 · Rank 68.1” in HR → Connections
at 390 px, with zero API requests. All 38 frontend tests passed, including
a check that the HR queue and Connections agree. Direct inspection of the
public hostname was blocked by the environment's HTTP proxy (403).
