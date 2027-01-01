# Referral Network delivery plan

P20 adds guided examples, controlled outcome reads, attendance decisions and bounded score reuse. See D37–D38. Keep AWS frozen. Next measure cold refreshes and mixed account workloads before production sizing.

P19 measured HR discovery on 10,000 profiles. Next compare query plans and test concurrent HTTP reads with realistic connection density. Keep AWS frozen.

Milestone 1 passed local packaging and isolation checks. Milestones 2 and 3 are complete for the fictional local pilot. All 16 direct-referral and 17 Tier 1 exit criteria are mapped in the [acceptance evidence](docs/competition/m2-m3.md). The [checkpoint](docs/progress.md) identifies what exists.
The [owner decisions](docs/decisions.md) govern the [full policy](docs/business-rules.md).
The original 25-day estimate assumed 54–71 hours. Rebase it on the confirmed deadline
without consuming the final three days. See [scope by tier](docs/scope.md) and
[full exit criteria](docs/milestones.md).

P18 adds the [challenge checklist](docs/competition/challenge.md), offline
release packaging and [verification labels](docs/verification.md). Keep AWS
frozen. Next, rehearse the synthetic judge setup from a fresh checkout,
review release rights and measure HR query cost using fictional data.
Real verification requires a separate decision.

| Days | Outcome | Evidence required to close |
|---|---|---|
| 1–5 | Runnable foundation | Clean checkout starts, migrations and health pass, sample login persists profile edits after restart, unauthorized role creation fails, rollback works |
| 6–12 | Direct referral | Candidate → referrer → HR works with accepted edges, first-hand vouch and versioned preview. Withdrawal denies old URLs and releases ownership |
| 13–18 | Complete Tier 1 | Two-hop route, private queue, deadlines, limits, duplicate races, notifications and recovery tested with isolated personas |
| 19–22 | Freeze and harden | Uncoached walkthrough, mobile and keyboard checks, measured performance and permission regression suite |
| 23–25 | Submit | Verify public access and rights, rehearse four minutes, reproduce release, reconcile evidence against commits |

## Current implementation

The React and TypeScript client uses Spring MVC APIs. The demo supports sample HR and professional sessions,
company-scoped role posting, MySQL persistence and a health probe. Owner-only sample profiles now persist.
Both sample accounts have private, filterable activity reports for new writes.
The [dashboard](docs/design/dashboard.md) provides a tab-local rehearsal. Separate Compose projects isolate local testers. The [member pilot](docs/member-pilot.md) adds accepted connections, private PDFs, recovery and direct referrals in MySQL.

GitHub Actions now checks the packaged build. The owner-only preview serves the
development UI while the session is running. Keep account testing owner-only. Verify Vercel, the Java host and MySQL together before launch.
Milestone 2 now has a local direct flow, manual holds and named consent.
Next verify external services before public onboarding. Milestone 3 includes
the intermediary path and private HR ordering. P10 covers admin grants, HR
approval, shared Inbox components, private notices and a local SMTP outbox.
External mail, hosted acceptance and production hardening remain open.

## Target architecture

One Java modular monolith with Identity, Hiring, Network, Referrals and Inbox.
Keep business decisions in server commands. Render only recipient-specific projections.
The [architecture and state paths](docs/architecture/README.md) and
[data model](docs/database/README.md) are proposals. A case version binds its participants,
vouch and disclosure. One delivery transaction checks eligibility, takes the company
reservation, updates quotas and records history and outbox events.

Draft → awaiting consent → optional intermediary acceptance → submitted → under review
→ shortlisted → interview → offer → joined. Declined, expired, rejected, withdrawn,
duplicate and closed are distinct outcomes. Define exact actor and state guards before coding.

Map the [HTTP commands](docs/api/README.md) to the [screens and recovery paths](docs/design/README.md).
Start with login, profile, verified company and role creation. Then implement the action inbox,
disclosure preview, trust chain, HR review and timeline. Every wait shows the responsible
participant, deadline where applicable and a safe next action.

## Risks and controls

- Prevent disclosure leaks with [authorization checks](docs/security.md) on every read, link and command.
- Exercise race conditions on MySQL and stale sessions in the [test plan](docs/testing.md).
- Resolve quota, edit and closure semantics before encoding affected transitions.
- Keep hosting at ₹0 with a [runnable release fallback](docs/deployment.md). Cut optional tiers first.
- Confirm competition eligibility, deadline and submission rights before relying on the schedule.

## P11 · Milestone 2 safeguards

Verified terminal case protection, uniqueness under concurrency, approved
contact disclosure and connection lifecycle. The next slice is an
intermediary suggestion with restricted visibility and named consent.
See [the evidence](docs/competition/evidence-pack.md) and [storage plan](docs/architecture/storage.md).

## P12 · Milestone 2 routing and release

Added the two-referrer path, bounded advance consent, profile and discovery
views, an isolated judge setup and withdrawal notifications. Next address
private HR prioritization and deadline processing. Durable private hosting
still depends on an external Java runtime and MySQL service.

## P13 · Hiring and disclosure safeguards

Use the [hiring desk](docs/member-pilot.md#try-the-hiring-desk) for daily work.
Verify terminal denial through both case reads and previously issued PDF URLs.
Next cover deadline processing, reminder delivery and concurrent expiry versus
action. Keep private hosting gated on a persistent API and database.

## P14 · Trusted referrals

Prioritize the handoff from someone the candidate knows, consent at each
disclosure, timely candidate tasks and privacy after a decision. Keep broad
recruitment software features behind this work. Review access abuse, PDF
safety and [real-data readiness](docs/security.md) before inviting real users.

## P15 · Private cloud pilot and referral deadlines

The owner confirmed AWS hosting and private Vercel login. Use the
[runbook](docs/deployment.md#aws-pilot) and [acceptance list](docs/testing.md#private-cloud-acceptance).
Prioritize validating the EC2 release and recovery before sharing access.
The next product slice is referral success reporting for professionals.
Do not expose HR ranking or revive closed-case access in reports.

## P16 · Repeatable testing, deployment preparation and competition evidence

Keep practice data isolated. Link each release to decisions, owner input,
capabilities, sourced model settings and verification. AWS OIDC automation
is opt-in. Next validate cloud recovery and address professional referral
outcomes without exposing private HR data.

## P17 · Referral outcomes and HR discovery

Acceptance covers private results, per-hop identity controls, real attendance
evidence, delivery-period conversion, priority search and ranked opt-in
discovery. Compare shared demo screens to actual member tests. Next benchmark
ranking on realistic history, validate low-volume bias and rehearse V16
rollout and recovery before opening access.
