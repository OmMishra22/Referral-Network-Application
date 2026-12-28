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
