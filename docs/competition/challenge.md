# Build with Codex · One-Month Challenge

The owner supplied the challenge instructions at P18. This checklist maps
the work to the eight stages and the three submission items. It does not
predict a score or constitute submission. The earlier planning rubric is
separate from these instructions.

## Lifecycle

| Stage | What happened | Evidence |
|---|---|---|
| Understand | The owner identified lost handoffs, hidden decisions and candidate privacy risks. | [Owner contributions](human-interventions.md) and [policy](../business-rules.md) |
| Plan | Defined two account types, two referral paths, consent and delivery limits. | [Plan](../../PLANS.md) and [decisions](../decisions.md) |
| Build | Implemented Spring Boot, MySQL and React with real role and case checks. | [First member workflow](https://github.com/OmMishra22/Referral-Network-Application/commit/06bd87b) and [P17 changes](https://github.com/OmMishra22/Referral-Network-Application/pull/28) |
| Test | Exercised migrations, access denial, scoring and the React walkthrough with synthetic data. | [Test guide](../testing.md) and [verified P17 run](https://github.com/OmMishra22/Referral-Network-Application/actions/runs/52956199419) |
| Review | Owner review caught terminal access and withdrawal defects. Added regression tests and rechecked permissions. | [Lifecycle fix](https://github.com/OmMishra22/Referral-Network-Application/commit/8d0d3a7) and [access fix](https://github.com/OmMishra22/Referral-Network-Application/commit/9f9d25d) |
| Document | Recorded the owner's corrections, Codex use, model settings, commands and failures. | [Activity](codex-usage.md), [capability ledger](capability-ledger.md) and [model record](model-decisions.md) |
| Ship | Published the fictional client via Git integration and provided a self-contained release option. | [Release PR](https://github.com/OmMishra22/Referral-Network-Application/pull/29) and [run instructions](../../README.md) |
| Automate | GitHub Actions runs tests and packaging. Evidence export records commit and CI references. | [CI](../../.github/workflows/verify.yml) and [export instructions](evidence-pack.md) |

## Submission checks

1. [Public source repository](https://github.com/OmMishra22/Referral-Network-Application)
   with [working instructions](../../AGENTS.md), commit history,
   [Java tests](https://github.com/OmMishra22/Referral-Network-Application/tree/main/src/test)
   and [frontend tests](https://github.com/OmMishra22/Referral-Network-Application/tree/main/frontend/tests).
   P18 baseline main b3cebea had 62 reachable commits. GitHub reported PUBLIC.
2. [Evidence pack](evidence-pack.md) with lifecycle, capabilities and model
   records. P0 is retrospective. P0–P7 effort entries were edited by the
   owner in [28c65cb](https://github.com/OmMishra22/Referral-Network-Application/commit/28c65cb).
   Treat those labels as later owner edits, not independent session telemetry.
3. [Online fictional walkthrough](https://referral-network-application.vercel.app/#demo)
   or use the downloadable ZIP. Extract it and open index.html. To reproduce it,
   build the walkthrough as in the README, then run
   `python3 scripts/challenge-release.py ../referral-walkthrough.zip` with
   Python 3.11+ from a clean checkout. The offline sample has no backend.
   For the working database and authorization paths use the [judge installation](../judge.md).

## Eligibility and evidence limits

- First commit bd408a1 was on 27 December 2026 at 20:48 UTC, which was
  28 December at 02:18 in India. The owner reports attending the workshop on
  27 December and confirms the earlier handover was inside the challenge
  window. The year 2026 follows the Git timeline. The first commit was the
  next local day. Timing is consistent with that account. The supplied text
  does not give an exact closing timestamp, time zone or inclusive-day rule.
- History shows two capitalization variants of the owner's name. Commit
  metadata alone cannot attest to individual authorship or ownership of all
  materials. Confirm originality, workshop distinction, rights, dates and
  any use of third-party material before final submission.
- Inspect the entire history for confidential code, credentials and customer
  data. The P18 pattern scan is limited. Exclude credentials, personal login
  sheets, raw logs, uploaded files, real identity records and database dumps.
- GitHub Actions is an optional enhancement already used. No @codex review
  or scheduled Codex task is claimed. The AWS deployment job is blocked.
  No live employer verification or paid service is necessary for judging.
