# Contributing

Check `git status -sb`, `git remote get-url origin` and `git ls-remote --heads origin`.
Preserve existing work. Use OmMishra22/Referral-Network-Application and the current checkout.

The owner delegates routine pulls, pushes and merges to Codex. Verify remote
branch tips and required checks before integration. Respect protections and
report conflicts that require a product decision.

Use main for verified releases and develop for integration. Branch from current develop
with docs/, feature/ or fix/ when needed. Use release/ for stabilization and hotfix/
from main for urgent repairs. Bring fixes back to develop. Avoid empty branch scaffolding.

1. Specify acceptance criteria. Check [approval rules](AGENTS.md) before changing scope.
2. Write failing rule tests, implement the smallest complete change and run applicable checks.
3. Run `python3 scripts/check_docs.py`, stage intended files, inspect `git diff --cached`
   and run `git diff --cached --check`. Review for secrets and unauthorized data exposure.
4. Update the plan, progress, changelog, decisions and competition evidence as applicable.
5. Commit a coherent checkpoint such as `docs: record consent decisions`.
   Push the topic with `git push -u origin HEAD`. Compare `git rev-parse HEAD` with
   `git ls-remote origin "refs/heads/$(git branch --show-current)"`.
6. Prefer a reviewed PR to develop using the [template](.github/pull_request_template.md).
   Promote verified releases to main. Avoid force pushes and history rewrites.
   Keep visibility, permissions and deployment settings unchanged without approval.

Start CI with documentation validation. Add Java tests, MySQL migrations and build with
the approved stack, then container smoke tests, versioned releases and approved deployment.
Stay within free limits. Distinguish local results from hosted runs.
