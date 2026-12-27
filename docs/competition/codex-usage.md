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
