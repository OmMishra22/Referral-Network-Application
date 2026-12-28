# Dashboard decisions and user problems

Start a session by answering three questions. What needs my decision? What will expire?
Who has my information? A count earns its place only if it helps someone find or
complete a task. These pain points come from a walkthrough of the agreed journeys.
Validate them with testers before treating them as observed user behavior.

**Saved** means a working server-backed feature. **Walkthrough** means fictional,
tab-local state only. **Planned** needs the actual referral engine or further decisions.

| User and problem | What the interface should show or do | Current boundary |
|---|---|---|
| New user has no idea what to do first | Offer a no-password sample task, an account selector and a reversible reset | Walkthrough |
| Professional cannot tell what is missing | Name the next missing field and show a four-field checklist with an edit action | Saved |
| User fears that editing a profile shares it | Show who owns the profile. Separate editing from consent | Saved for sample accounts only |
| Candidate has requests across companies | Search by employer or role, filter by who owes action, open the nearest decision | Walkthrough |
| Candidate has to chase updates | Name the next actor, show the next deadline and compare each step of the referral path | Walkthrough. Real timestamped activity history planned |
| Candidate is unsure what a company will see | Show the exact recipient, intermediary, disclosed fields and vouch version before approval | Walkthrough. Immutable disclosure snapshots and renewed consent planned |
| Accepted invitation stalls | Allow one reminder, mark it used, retain the inactivity deadline | Walkthrough. Real delivery and inactivity reset definition pending |
| Candidate wants to revoke access | Explain the limits of recall, confirm withdrawal, remove the case from HR | Walkthrough. Real reservation release and old URL denial must be atomic |
| Two people offer to refer the same person | Only show “Already in process” on conflict. Never disclose who got there first | Planned. Requires transactional ownership across roles |
| Referrer cannot see unfinished work | Surface draft vouches, deadlines and the next handoff. Explain a first-hand example | Walkthrough. Draft authoring and autosave planned |
| Referrer fears overcommitting | Show remaining per-role and open-case capacity before accepting, with a reason if blocked | Planned after counting and recycling rules are settled |
| Intermediary is unsure why they are involved | Minimal preview before acceptance. Show routing, deadline, accept or decline | Walkthrough |
| Missing accepted connection or unverified company blocks delivery | Name the missing link and offer an eligible alternative or invitation without exposing personal data | Planned |
| HR accidentally reposts a role | Search recent titles, warn on a possible match and allow legitimate repeat titles | Saved. Last ten roles only |
| HR loses track of review work | Limit the queue to received cases. Offer review and shortlist, with the vouch and route | Walkthrough. Private HR ordering stays server-side when implemented |
| User gets stuck after expiry or decline | State why the current route ended and how to retry | Walkthrough explanation. Real retry and rerouting planned |
| Important changes get buried in notifications | Group by case, separate tasks from FYI, link to the precise action, deduplicate deliveries | Planned with notification outbox |
| User is on mobile, uses a keyboard or cannot distinguish colors | Use named statuses, text deadlines, clear focus, native dialogs and keyboard controls | Implemented. Full accessibility audit pending |

## Rules for implementation

- Keep the walkthrough isolated from signed-in profiles, job posts, mail and real actions.
  Switching the sample perspective never grants permissions. Never use client filtering
  as the access control for a live queue.
- Recompute counts from the same visible cases as the list. The overview filters the
  inbox. The deadline list gives an independent chronological view. Do not infer a
  rejection from a delay or display a candidate's position in a private queue.
- The walkthrough starts with deadlines already partly elapsed. It uses browser time.
  Real deadlines need server enforcement, explicit time zones and stale-action rejection.
- Keep each control useful on empty, denied, expired and failed requests. Provide
  an explicit recovery path before adding more metrics or charts.

## Start from the candidate

Use the account selector for Professional or HR. Within Professional, the
second control switches the example person and their position in this case.
Start with the Frontend engineer role to try the whole route. Earlier fixtures
remain available to inspect later stages. The intermediary can suggest an HR
connection without seeing applicant data. Only the candidate can approve the
final route. The hold clock returns work to Needs you for a manual decision.
Platform invite previews stay in memory and do not affect referral access.
A separate server workflow for invites, verification and acceptance is pending.

## Completed tasks

Open Reports to see completed work by action date. Daily groups local time into
four-hour intervals, weeks start Monday and months follow calendar boundaries.
The comparison uses the previous full period. The main total stays in context
when a bar narrows the task breakdown and CSV. Export times use UTC.

In the walkthrough, changing perspective switches the acting person. Inbox
search or status filters restrict history to matching cases and exclude the
fictional background history. Reset restores sample data. Signed-in history
tracks changed profiles and successful HR posts only. Once server-side referral
commands exist, connect their approved events to the same charts.

## Usability checks for the next review

Without coaching, can a candidate identify the first deadline, explain exactly who
will see their data, and find a waiting case? Can an intermediary explain the limited
preview? Can HR find a newly submitted case and see it disappear after withdrawal?
Record time, incorrect clicks, unanswered questions and the change made in response.
