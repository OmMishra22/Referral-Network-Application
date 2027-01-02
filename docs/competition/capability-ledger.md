# Competition capability ledger

Read alongside the [usage log](codex-usage.md), [owner interventions](human-interventions.md),
[model records](model-decisions.md), [decisions](../decisions.md) and
[evidence pack](evidence-pack.md). Earlier entries are preserved as originally
recorded. The absence of an earlier plugin or model record is not evidence of
its use. Use the GitHub history for exact revisions and timestamps.

## P16 · Local scenarios and operator workflow · 2026-12-30 UTC

- **Objective** Make post-update work repeatable and let the owner exercise
  referral paths without re-registering members or writing practice data to AWS.
- **Owner** Requested a command file and shared fictional credentials, approved
  local admin access and chose a disabled OIDC/SSM rollout over immediate EC2 changes.
- **Decisions** D28–29. The local test classpath and a separate database preserve
  normal users and the four-account judge flow. A dedicated SSM command limits
  deployment to a reviewed main SHA. No static AWS access keys.
- **Capabilities** Inspected Spring Boot plugin metadata, wrote JVM and Node tests,
  exercised MySQL and the live local HTTP API, built command-line launchers,
  simulated failed deployments and linked verification to Git history.
- **Tools and plugins** Codex Cloud workspace and shell, asynchronous owner
  questions, Git, GitHub CLI, Docker Compose, Java 21, Maven, Python, Node 24,
  MySQL and Mailpit. GitHub Actions and Vercel are repository integrations.
  No AWS, GitHub or Vercel connector was invoked to administer those services.
  No additional service plugin or subagent used in this checkpoint.
- **Failure and fix** A first login before the seed transaction committed
  returned 401. Added a ready message after Spring runners finish. Tested
  cold start, all credentials, restart without reseeding and a fresh project.
- **Validation** See [P16 checks](evidence-pack.md). Deployment commands use
  simulated host tools. No personal Windows or AWS session was accessed.
- **Trace** Branch feature/local-scenarios, scripts/Practice.java,
  scripts/LocalBackup.java, PracticeAccounts, ops/aws and the verification
  workflow. Exact commit and merged PRs are exported from Git and GitHub.

## P17 · Referral signals · 2026-12-31 UTC

- **Objective** Report progress without reopening closed cases or revealing a private priority.
- **Owner** Proposed seven changes and the model weights. Chose High, per-handoff privacy and confirmed attendance.
- **Decisions** D30–D33. Role labels replace hidden names. No automatic hiring decision. HR discovery is opt-in.
- **Capabilities** History and schema inspection, test-first implementation, Flyway migration, owner-scoped SQL, React reuse, role-switch rehearsal, mobile and keyboard checks.
- **Tools and plugins** Cloud workspace, asynchronous clarification, Git and GitHub CLI, Java 21, Maven, Docker Compose, MySQL 8.4, Node 24, TypeScript, Vite, Python, Playwright and Chromium. GitHub Actions and Vercel are repository integrations. No AWS access, external scoring model, service connector or subagent used.
- **Failure and fix** Missing notice kind and source search failed first. Optional discovery required a nullable request field. Existing history changed the platform prior, so compare against measured rates instead of assuming an empty platform. A browser check expected the wrong example rank. Verified 70.5 for priority 4 and credibility 60.
- **Validation** [P17 checks](evidence-pack.md). No real personal data. Public network inspection blocked. No native Windows run.
- **Trace** feature/referral-signals, V16, CredibilityIT, NetworkIT, fictional.test.mjs, Walkthrough, Sources and HiringReport. The export links commits, PRs and available Actions runs.

## P18 · Submission review and verification labels

- **Objective** Compare the project with the supplied challenge text, keep
  AWS untouched and explain proposed trust checks in the product.
- **Owner** Supplied the market comparison, workshop timing, handover
  confirmation, challenge wording, AWS freeze and labels-only choice.
- **Decisions** D34 and D35. Package a standalone fictional release to remove
  the need for judge access to member services. Use explanations instead of
  adding a provider, database records or scoring changes.
- **Capabilities** Repository audit, owner clarification, test-first changes,
  workflow review, React implementation, browser testing and evidence export.
- **Tools and plugins** Codex workspace tools and interactive clarification,
  Git and GitHub CLI, curl, Python, Chromium with Playwright, Docker Compose,
  MySQL, ClamAV, Maven, Node, TypeScript and Vite. GitHub Actions and Vercel
  are repository integrations. No AWS session or live verification provider.
- **Failure and fix** Tests initially found no release builder, hard freeze
  or verification module. Added all three and reran. The network denied
  access to the four market links. Kept claims attributed and provisional.
- **Validation** 50 Java and 35 frontend tests passed. Local browser checks
  covered mobile and desktop, keyboard expansion, private consent, dated
  examples and simulated API failure. The release contains synthetic data.
- **Trace** [Checklist](challenge.md), [D34 and D35](../decisions.md),
  [guide](../verification.md) and the merge and CI index in the exported pack.

## P19 · Network usability and scale

- **Objective** Reduce scrolling and measure the cost of HR ranking.
- **Owner** Specified seven refinements and confirmed retrospective score visibility.
- **Decisions** D36. Preserve HR-only access and score thresholds. Avoid adding
  cached scores until their freshness and concurrent performance can be tested.
- **Capabilities** Inspected UI and SQL, wrote tests, seeded transactional data,
  measured latency, exercised the browser and reviewed role visibility.
- **Tools and plugins** Codex shell, interactive clarification, GitHub CLI, Docker
  Compose, MySQL, Maven, Node, TypeScript, Vite and Playwright with Chromium.
  No AWS access or external scoring service.
- **Failure and fix** Two demo tests exposed opt-in and invitation limitations.
  Corrected a Java assertion typo and removed legacy practice opt-in calls
  found during compilation. Rebuilt and reran the suites.
- **Validation** 52 Java and 36 frontend tests passed. Checked two browser
  widths, arrow keys, invalid priority, search, invitation, acceptance and edit.
- **Trace** [Benchmark](evidence-pack.md), [decision](../decisions.md),
  SearchScaleIT and the release snapshot's GitHub index.

## P20 · 31 December 2026

- **Objective** Reduce search cost, review disclosure boundaries and make
  the candidate, HR and referrer walkthrough easier to follow.
- **Owner** Chose High, corrected no-show credit, approved link disclosure,
  summary fields and a 30-second limit for reused scores.
- **Decisions** D37–D38. Keep attendance separate from credibility. Cache
  shared inputs only. Retain a live query for each HR user's ordering.
- **Capabilities** Test-first workflow changes, query experiments, local
  concurrent HTTP measurement, role-based checks and browser rehearsal.
- **Tools and plugins** Codex shell and structured clarification, GitHub CLI,
  Docker Compose, MySQL, ClamAV, Maven, Node, Vite, Python and Playwright
  with Chromium. GitHub Actions and Vercel run through repository integrations.
  No AWS calls or live member requests.
- **Failure and fix** The demo allowed a premature offer. Guarded both
  transports. An omitted page field returned 400. Defaulted it to zero.
  A SQL-only experiment had mixed results. Tested shared scores and changed
  the directory query to check existing edges before fetching company data.
- **Validation** Java, frontend, packaging and synthetic Chromium checks
  at 360 and 1250 pixels. The evidence log distinguishes HTTP measurements
  from the earlier service timings.
- **Trace** [Rehearsal](demo-script.md), [load test](../testing.md),
  [review](../security.md), NetworkIT, ScoreSnapshotTest, CredibilityIT
  and merged changes in the snapshot index.

## M2 and M3 release evidence

Used Codex shell commands, GitHub CLI, Maven, Docker Compose, Chromium with
Playwright, real ClamAV and Mailpit. Clarified the terms requirement with
the owner. The first browser timing check read the trust chain before the
dialog had rendered. Waiting for the first participant made the check
observe the visible UI. The judge startup check waits for the seeded users
and application readiness. See the [acceptance map](m2-m3.md).

## Judge history and mobile queue

Selected five candidates with distinct fictional profiles. Each contributes
one decided referral. Ben replied to all five, three passed screening, two
completed interviews and one was hired. The HR search uses the ordinary
score calculation. Seed records use the existing sample HR recipient so
the judge's own queue starts clear. Tools used include Codex shell,
structured clarification, Docker MySQL, Maven, npm, Playwright and GitHub CLI.
