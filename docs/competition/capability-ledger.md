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
