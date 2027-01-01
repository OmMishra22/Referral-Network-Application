# Decision register

## Accepted by the owner

| ID | Decision | Consequence |
|---|---|---|
| D01 | Every adjacent connection must be accepted. At most one intermediary. | Recheck the complete route at delivery. |
| D02 | Consent binds recipients and contents. | Edits invalidate consent. Show only minimal intermediary preview before acceptance. |
| D03 | First complete, consented HR delivery owns candidate × company for six calendar months. | Serialize across roles. Return only “Already in process” on conflict. |
| D04 | Withdrawal overrides the earlier retention proposal. | Revoke access and release only that case’s reservation atomically. |
| D05 | Five candidates per role per referrer and five open cases per referrer. | Enforce both limits under contention. |
| D06 | HR privately ranks each referrer 1–5. | Only the assigning HR can see their rating. |
| D07 | Unaccepted invite 7 days, unfinished accepted vouch 10 inactive days with one applicant reminder, consent 5 days, intermediary 3 days. | Keep separate clocks. |
| D08 | ₹0 budget and synthetic judge access across all roles. | Sample mailbox, sample verification and runnable release fallback. |
| D09 | Genuine branches, checkpoints, documentation and incremental CI/CD. | Keep release history reviewable. |

See [full policy](business-rules.md) and [prior interventions](competition/human-interventions.md).

## D10 · Option A approved on 2026-12-28

The owner approved Spring Boot MVC, Thymeleaf, CSS and focused JavaScript with
session security, validation, JPA, MySQL, Flyway, Maven and Docker. The first local
demo uses JDK 21, Boot 4.2.1, Maven Wrapper 3.9.11 and MySQL 8.4. These versions
were selected for the compatibility check. No Spring Modulith dependency yet.

| Choice | Value for this project | Cost and mitigation |
|---|---|---|
| MVC + Thymeleaf | One build, ordinary HTML forms and a server-rendered disclosure preview. Fits the owner's Java experience. | Full navigation needs a round trip. Add small JS enhancements for the animated trust chain and filters. |
| Spring Security sessions | Integrated login, CSRF and logout for same-origin forms. | Sessions need shared storage across instances. Check membership and consent again on every protected operation. |
| JPA + MySQL | Relationships and transactions support a single winning reservation. | ORM queries can over-fetch. Inspect SQL and test locks with real competing MySQL transactions. |
| Flyway | Repeatable schema history across machines. | Applied migrations need forward fixes or recovery from a tested backup. |
| Maven + Docker | Wrapper pins the build and Compose supplies an isolated database. | Initial downloads, JVM memory and database startup may strain free hosts. Measure before choosing one. |

React with TypeScript would be stronger for dense interactive dashboards and optimistic
updates. It adds a front-end toolchain, client state and API contracts. Revisit when
live collaboration or complex queue interactions justify them. Either client needs
server authorization and version checks. Keep business policy independent of views.

## D11 · React migration approved on 2026-12-28

Supersedes D10 for the client. The owner wants practical React experience and a
portfolio example alongside the competition build. Switching while only three views
exist limits the rewrite. React components can later support dynamic queues and
consent previews. TypeScript makes form and response shapes explicit. The costs
are a Node build, API contracts and handling asynchronous UI states.

Use React, TypeScript, Vite, Tailwind CSS and Lucide icons. No routing, animation
or data cache libraries are needed for this slice. Spring Boot serves Vite assets
from the same origin. Retain session cookies, CSRF, company authorization and MySQL.
No schema change. See the [frontend walkthrough](../frontend/README.md).

## D12 · Action dashboard and private sample profiles · 2026-12-28

The owner asked for a practical dashboard and approved MySQL persistence with
owner-only access for the two fictional accounts. Keep profile updates independent
of referral sharing. Username comes from authentication. Only synthetic examples
appear in the separate browser walkthrough. Start with the nearest actionable
decision and show who acts next, with a route to the relevant case. Follow the
[dashboard coverage map](design/dashboard.md) as live workflows become available.

## D13 · Private completion history · 2026-12-28

The owner approved MySQL history for both sample accounts so reports survive
restarts. Store only an internal ID, the authenticated username, a task type
and timestamp. Record a changed profile or successful role post within its
existing transaction. Avoid reconstructing earlier events from current records.
Restrict reports to the signed-in account. Keep fictional referral activity in
the browser. Shared sample logins still require isolation before judge access.

## D14 · Routing and holds · 2026-12-28

The owner wants the initial request to reach the connected referrer alone. The
referrer proposes a direct HR contact or asks one intermediary to suggest an
eligible contact. Before consent the intermediary can see only the role, company
and referrer. Candidate approval must cover the final route and vouch. A general
platform invite never establishes a connection, membership or consent.

The owner selected manual review after a hold expires. Ordinary deadlines keep
running. The browser rehearsal offers 1, 24 and 48 hours where they fit, and a
three-day routing example. These timings are illustrative. Confirm live routing
and hold limits before implementing server policy.

## D15 · Private preview and CI · 2026-12-28

The owner requested GitHub Actions and owner-only live access for now. Keep the
authenticated cloud preview separate from the public repository. Do not enable
public hosting until the owner revisits it. The workflow has read-only repository
access and uses disposable credentials. No deployment secrets are required.

## Remaining decisions by implementation need

Resolve each when its first use case requires it. Record the owner’s choice, rationale, affected rules and tests here.

1. Recheck supported versions and image compatibility before release.

2. Competition eligibility for an original product.

3. Official competition deadline and current remaining time.

4. Exact definition of meaningful activity for the ten-day unfinished
   vouch deadline.

5. Whether referral quota slots recycle after rejection, withdrawal,
   expiry or closure.

6. When an open-case quota begins to count.

7. Whether intermediary participation consumes an open-case quota.

8. Default HR priority (resolved in D23).

9. Priority tie-breaking order (resolved in D23).

10. Details visible to an intermediary following acceptance.

11. Reconsent behavior when a submitted application is edited.

12. Reservation treatment during an edited application awaiting
    renewed consent.

13. Reservation treatment after rejection, expiry, closure and
    successful hiring.

14. Behavior when the six-month reservation ends but an older
    application remains active.

15. What happens when a previously accepted connection is revoked
    during an active case.

16. What happens when company verification or terms acceptance is
    withdrawn.

17. Whether a closed role cancels all active applications or only
    stops new applications.

18. Real company verification strategy.

19. Who can confirm a successful hire and whether that outcome can be
    disputed.

20. Data retention and deletion requirements before real production
    use.

21. Real email integration after the sample demonstration.

22. Whether an eligible zero-cost public hosting platform is available.

Resolve decisions when needed.

## D16 · Feedback hosting and onboarding · 2026-12-28

The owner superseded D15 for a fictional Vercel walkthrough only. Keep member
data and the account API off the public preview. Support self-registration and
a general invitation link. New accounts always start as professionals. HR
approval is a separate future operation. The pilot uses usernames, salted
password hashes and private profiles. The email draft requires the sender to
choose the recipient and send it. No outbound mail service is configured.

## D17 · Private integrated pilot · 2026-12-28

The owner approved a full React client on Vercel, an authenticated proxy and
separate zero-cost Spring Boot and MySQL hosting for private testing. No provider
account or payment has been provisioned. The owner approved a local test mailbox
and Spring Security OAuth2 for Google. A Google subject owns its own professional
profile. Never link an existing password account by matching email. A simulated
mailbox success has no security privileges.

## D18 · Member pilot · 2026-12-28

The owner chose name, private email, optional mobile, private career sections,
a PDF résumé and a one-use recovery code saved at signup. Authenticated
operators review HR requests outside the app. New members have no HR rights.
For the pilot a member can connect by exact username. Only the display name
and headline accompany that identity. Use synthetic data.

The initial request names a connected professional, a company and role. A job
posting or external URL is optional. A request consumes one of five open
slots until closed or expired. The reverse pair is blocked for six calendar
months from HR delivery. The proposal fixes the HR contact and vouch.
Only the named HR recipient may receive the frozen application and selected
PDF upon approval. Vercel is the only connected hosting service reported.

## D19 · Administration and test delivery · 2026-12-28

The owner approved a dedicated administrator bootstrapped from a private
environment password, additional administrators with specific grants,
protection of the last administrator, and an audit trail. Keep Professional
and HR as the only signup options. Use separate grants for HR decisions,
administrator management and audit reading. Disable accounts reversibly.
Preserve at least one active manager with a permanent password.

The owner approved private notifications and a MySQL outbox with Spring Mail
and local Mailpit. No delivery to external providers. Keep application content,
contacts, credentials and PDFs out of notification messages.

## D20 · Active referrals and contact consent

The owner flagged the withdrawal bypass and duplicate slot usage. A final
decision preserves HR history and the original six-month reservation. Count
one open case per candidate, referrer, company and role. For this pilot,
compare the resolved title ignoring case and repeated whitespace, even when
one request references a posting. Existing duplicates stay in history.

The owner chose to finish or withdraw active referrals before removing a
connection. This protects ongoing work at the cost of delaying disconnection.
The sender may cancel an outstanding connection invitation.

The owner chose a snapshot of the displayed career email at approval. Only
the selected HR member at the relevant company can read the copy. Later
profile changes and existing deliveries are deliberately isolated. No mobile
field is shared. The copy adds retention obligations before public launch.

## D21 · Professional participation, discovery and consent

The owner chose optional advance consent per application or approval at
each handoff (default). Limit advance consent to one optional connected
second referrer and one authorized HR member at the target company. The
owner requested application details and the selected résumé for everyone
reviewing the case. Share a snapshot of professional fields, the note and
optional PDF with Referrer 1 on submission and Referrer 2 on authorization.
Keep the D20 contact boundary. HR gets the approved address and mobile is
excluded. Free text and PDFs may themselves contain contact information.
Existing requests retain their original scope.

Referrer 2 consumes a slot on acceptance. Both referrers have the six-month
reverse restriction from delivery. Use the existing three-day invitation,
five-day approval and ten-day pending work windows. Preserve Referrer 1's
vouch. Only participants who received a case get a generic withdrawal
notice with no case ID. Remove the shared snapshot on withdrawal.

The owner approved signed-in suggestions with name and username, a dedicated
fictional judge database, a temporary private Cloud test installation and
checked integration into main. Keep Vercel account calls gated. No paid host.

## D22 · End reviewer access with the case

The owner identified an access leak after decline and delegated the final
stage policy. Both referrers lose the entire case, career snapshot and PDF
at decline, expiry, withdrawal, rejection or closure. Access requires an
explicit active stage even when no deadline exists. The candidate keeps their
record. The authorized receiving HR retains delivered history on rejection
and closure. Withdrawal continues to revoke that access. Already downloaded
files cannot be recalled.

## D23 · Private ordering and recruitment activity

The owner selected 1–5 per HR owner and final referrer. Default to 3.
Order by higher value, then newest delivery, then descending case ID.
Direct cases use Referrer 1. Two-hop cases use Referrer 2. The authenticated
HR-only queue applies this before pagination. The shared Inbox never returns
priorities, private follow-ups or queue positions.

The owner approved a shared case timeline with actor, action and time.
Keep history with the candidate after withdrawal. Apply existing disclosure
and active-stage checks for other participants. Record only committed actions
from V13 onward. Do not invent prior actors or dates. All participants who
can still read the case can see the scheduled interview. Private HR reminder
and priority edits never enter this timeline.

The owner approved screening, interview scheduling, offer, hired and rejection
with daily follow-ups. Preserve the prior shortlist and close options. Allow
interviews from screening or shortlist and rescheduling during interview.
Record offers after interview and hiring after offer. These are in-app status
changes. No external invitations, offers or calendar appointments are sent.
Each open case has one private next follow-up. Today uses the browser's local
calendar day and includes overdue follow-ups. Holds still require a decision.

## D24 · Confirmed introductions and outcome privacy

The owner selected a seven-day, single-use invitation. An authenticated
professional claims it. The candidate checks the connection and explicitly
sends the application. A pending invitation holds only the target company,
role and identities. Keep general signup separate. Limit active drafts to 50
per candidate. The owner approved priorities at HR acceptance and on existing
connections using D23. Both participating referrers get a result-only notice
on hire, rejection or closure. D22 still denies their case reads. Collect no
private recruiter notes. The shared application message remains distinct.

## D25 · Attempt limits and local scanning

The owner approved MySQL windows for login (including staff), registration
and recovery. Five failures per username and operation in a 15-minute window
trigger a 15-minute lock from the fifth attempt. A separate source ceiling
of 60 requests per 15 minutes bounds attempts across names. Use the server's
observed peer address. An upstream proxy can share this allowance across
users. Validate trusted client addressing before a multi-user deployment.

The owner approved local ClamAV and blocking uploads on scanner failure.
Also scan on authorized download for earlier files. Never send documents to
an external scanner. Keep fictional-only testing pending signature freshness
and compliance review.

## D26 · Owner-operated private AWS pilot

Retain React on Vercel, with private develop traffic through the authenticated
relay to DuckDNS, Caddy and Spring Boot on EC2. MySQL uses a dedicated EBS
mount. ClamAV stays on loopback. The owner deployed and tested the pilot.
No production signup, public judge access or further spending was approved.
Review credit expiry and operating costs separately.

## D27 · Automatic deadline notices

The owner approved indexed V15 processing and a warning for the person who
must act in the final 24 hours. Notify the candidate at expiry. Preserve
the separate one-time candidate reminder. Keep D07 timeouts unchanged.
Opening, holding, resuming or reminding does not reset the clock. A new
stage resets warning eligibility. A hold alone never closes a case.
Applying the migration to AWS waits for a separate Java rollout.

## D28 · Local practice

The owner chose one password for all fictional personas, including a
privileged local admin. Generate it on each PC outside Git. Seed once using
test-only code and a loopback-only database with a dedicated volume.
Leave both the ordinary member database and the existing four-account
judge workflow alone. Starting fresh preserves older practice volumes.
Never distribute the practice admin or passwords to judges.

## D29 · Disabled AWS release workflow

The owner selected GitHub OIDC and Systems Manager over a manual-only
helper. No access, resource or credential changes on AWS were authorized.
Require an explicit repository flag, restricted environment, successful
main verification and a host marker. Back up before replacement. Never
automatically import SQL or roll back across different migration sets.

## D30 · Identity at each handoff

The owner chose independent forwarding decisions over a global HR directory
setting. Referrer 1 may hide Referrer 2 from the candidate. The person
forwarding to HR may independently hide HR. Default visible. Preserve the
company, role and stage. Hide recipient handles, names, headlines, timeline
actors and free-text vouches from the candidate for the relevant route.
This does not conceal membership outside the case. Warn at submission and
approval. Never infer permission for hidden forwarding from a legacy advance
consent. An explicit handoff can still be declined. No extra recipient.

## D31 · Outcomes and interview evidence (amended by D37)

The owner requested a highlighted hire, summary-only outcomes and HR reporting.
Keep result notices anonymous for both referrers. The owner chose a separate
attendance confirmation over assuming an interview occurred because a date
was booked. Count each application once in the HR delivery period. Time to
hire measures delivery to the recorded hire. See [definitions](business-rules.md).

## D32 · Private ranking and voluntary discovery

Adopt the owner's 70/30 formula with five prior observations, five decided
applications and three candidates. Count both participating referrers.
The owner chose platform baselines for New and private profiles and no points
for unverified work or employer claims. HR can use priority alone as a filter.
Rank discovery by credibility without a priority. Ordinary member search is
unchanged. Reassess weights on representative data before launch.

## D33 · Shared fictional walkthrough

Replace the older independent public dashboard flow with the member React
screens and an in-memory fictional transport. Keep uploads, identity, recovery,
invitations by link and real mail outside this simulation. No live account,
AWS access or deployment settings are needed to run it.

## D34 · Challenge evidence and AWS freeze

The owner supplied the one-month challenge text, reported a 27 December
workshop and confirmed the handover fell inside the window. Maintain the
[eight stages](competition/challenge.md) and provide a runnable fictional
release. Do not rely on access to a private pilot for judging. The owner
prohibits AWS writes. Hard-disable the deployment job in source even if a
variable is enabled. Keep GitHub checks and the public UI workflow active.
Reopening AWS requires a new owner instruction and reviewed code change.

## D35 · Explain verification without collecting evidence

The owner selected labels and a production explanation over a local check
simulator with stored results. Show dated fictional examples only in the
public walkthrough. Pilot membership, mailbox tests and career claims do
not establish employer authority. No new data, eligibility gates or
credibility points. Keep the [launch design](verification.md) provisional.

## D36 · One directory and private priority

P19 supersedes the discovery opt-in from P17. The owner expressly authorized
showing HR all eligible scores, including previously private ones. Keep the
five decisions and three candidates threshold, neutral fallback and zero
verification points. The legacy column remains unused. Notify members
before a future pilot rollout. Names and usernames support literal substring
search, including spaces. HR can set its own 1–5 priority on send, acceptance
or after connecting to a professional. Only the owner sees it. Keep ten rows
per page, rank and filter first, and keep primary actions visible.

## D37 · Decisions, disclosure and attendance

The owner replaces counts-only outcome access in D31. Both participating
referrers can list candidate display name, requested role, company and
decision date for delivered hires, rejections and closures, including older
decisions. No additional identity, document, note or case access follows.
The bell remains generic for referrers. Candidates alone receive the
highlighted hire alert. Show a missing date as unavailable.

D24 invitation links reveal only sender display name, target company and
requested role to a signed-in professional before claim. Warn the sender
that forwarded links have the same preview. Keep candidate confirmation.

After the scheduled start the assigned HR must record Attended or No-show
before offering. Rescheduling resets the requirement. The owner permits an
offer after either choice. On decided cases a no-show followed by an offer
earns interview credit once for both eligible referrers. HR attendance
figures include only actual attendance. No backfill or invented attendance.

## D38 · Bounded score reuse

The owner approved one in-memory snapshot per Java process containing only
eligible username/score pairs and the neutral average. Refresh on demand
after 30 seconds or after a relevant local transaction commits. Compute
permissions, live connections, private priorities, rank and filtering on
every request. No database migration, distributed cache or AWS rollout.

## Synthetic judge access and HR eligibility

For M2 the owner accepts approved company membership as the HR eligibility
check on fictional applications. Delivery rechecks the assigned company.
Applicable terms acknowledgement and company verification require a separate
launch implementation before real onboarding. A judge opens one of four
seeded accounts by selecting its role. This runs on the disposable local
judge database under the members and judge profiles. Hosted mode excludes it.
