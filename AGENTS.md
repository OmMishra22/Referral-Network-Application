# Working rules

## Truth

- Never invent an API, library, config key, file or test result. Check the
  installed version or official docs; if unsure, say so.
- Say "done" or "passing" only after running the command; show the command
  and the result.
- Separate what you verified from what you assume.
- Do not fake features. Label any mock or stub in the UI and in your report.

## Standing owner instructions

- No AWS writes, deployments, uploads or changes. Do not trigger the private
  backend through the Vercel relay. Keep the AWS workflow blocked in source.
  Only a later explicit owner instruction may lift this freeze.
- Follow the [one-month challenge checklist](docs/competition/challenge.md).
  In future progress reports distinguish implemented, simulated and planned
  work. Track all eight stages, capability and model evidence and any
  outstanding eligibility conditions. Keep public outputs synthetic.
- For verification show the specific check, date, scope and limits. Separate
  mailbox access, company review, hiring authority and referral performance.

## Decisions

- Ask before: adding a dependency, changing schema already deployed, changing
  a product rule, deleting files, spending money, or anything affecting
  security or privacy.
- Give 2-3 options, trade-offs, your recommendation; wait. Log the choice in
  docs/decisions.md.
- Decide small reversible details yourself and mention them.

## Work loop

- One milestone at a time, small diffs. Update PLANS.md.
- Write tests for rules first, then code. Run tests, lint, type check and build.
- Review your own diff for access-control holes, then commit.
- Report: what changed, how verified, what is left, next step.
- After two failed fixes, stop, explain the cause you suspect, and ask.

## Security

- Check permission on the server for every request. Test that each role
  cannot read others' data.
- Validate all input. No secrets or personal data in code or logs. Private
  file links expire.

## Performance and scale

- Measure before optimising. Targets: API p95 under 300 ms on seeded data of
  10,000 users, Lighthouse 90+ on mobile, initial JavaScript under 200 KB gzipped.
- Index real queries, paginate all lists, avoid N+1 queries, lazy-load routes.
- Keep the app stateless apart from the database so it can run as more than
  one instance. Send email through an outbox.

## Deployment

- Deploy in milestone 1 and keep main deployable.
- Docker, environment variables, Flyway migrations, health check, seed
  script, README with setup and rollback.

## UI

- Reuse components and design tokens. Test at 360 px width. Check keyboard
  use and reduced motion.

## Project commitments

- Maintain genuine GitHub history.
- Use the agreed multi-branch development workflow.
- Push meaningful checkpoints to the intended GitHub repository.
- Maintain the competition Evidence Pack during development.
- Track relevant architectural and business decisions.
- Keep the zero-cost budget.
- Respect the confirmed business rules.
- Never expose private HR priority.
- Never bypass candidate consent.
- Keep judges restricted to synthetic sample data.
- Prefer a complete and tested Tier 1 before optional functionality.
- Use the actual connected checkout and preserve user changes.
- Do not create additional Git worktrees unless expressly requested.
- Keep future Codex sessions able to resume from repository
  documentation.

## Resume

Read PLANS.md, docs/progress.md, docs/decisions.md and docs/business-rules.md first.
Check Git status and available branches. Follow CONTRIBUTING.md and record actual
verification in docs/competition/evidence-pack.md. Treat proposed designs as drafts.

## Evidence for each checkpoint

Before implementation, record the model and selected reasoning effort shown
by the runtime or confirmed by the owner in docs/competition/model-decisions.md.
Identify the source, task risk, why the choice fits and validation results.
Record setting changes separately. If the setting is hidden, ask for the UI
selection and mark it pending until confirmed. Never infer it from task length
or reconstruct old settings. Pair each P8+ usage entry with its own row.

For P16 onward maintain docs/competition/capability-ledger.md alongside
the usage, human intervention, decision, model and evidence records. Include
the prompt or objective, owner contribution, decisions and alternatives,
tools and plugins actually used, observed failure and correction, checks,
privacy limits, and traceable change references. Keep commands and results
reproducible. Separate owner reports, local simulations, CI and live work.
Never archive secrets, raw environment dumps, real personal data, private
reasoning or invented historical settings. After a release, export a
sanitized snapshot with scripts/competition-pack.py for the owner.

The owner changes effort frequently. For each new checkpoint, use the
current visible setting or the owner's confirmation for that turn. Do not
carry forward an earlier effort as if it were observed again. Keep a separate
entry for any change within the checkpoint.
