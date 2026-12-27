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
