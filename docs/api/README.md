# Sample HTTP API

Spring Security manages the session cookie. Use the same origin and fetch the
current CSRF token from the session before posting. Send it in `X-CSRF-TOKEN`
on every POST and PUT. Fetch a fresh session after sign-in or sign-out.

| Method and path | Contract |
|---|---|
| GET /api/session | JSON with csrf and persona. Persona is null, hr or professional. |
| POST /api/login | Form-encoded username and password. Returns 204 on success or 401 on failure. |
| POST /api/logout | Ends the session and returns 204. |
| GET /api/companies/{companyId}/roles | HR member only. Returns company name and latest ten titles in descending ID order. |
| POST /api/companies/{companyId}/roles | Same membership check. Accepts JSON with a nonblank title up to 100 characters. Returns 201 and the updated list. |
| GET /api/me/profile | Signed-in owner only. Returns name, headline, skills and summary. |
| PUT /api/me/profile | CSRF-protected JSON replacement. Name required (60 characters), headline (100), skills (160) and summary (400). All fields must be strings. Ownership comes only from the session. |
| GET /api/me/completions?from=…&until=… | Owner-only counts by minute and task type. Epoch milliseconds, inclusive start and exclusive end. Returns an array of {at, type, count} with the earliest matching timestamp per group. Invalid ranges or spans over 64 days return 400. |
| GET /health | Checks database connectivity and returns UP on success. |

Example valid role payload is `{"title":"Java developer"}`. Invalid input returns
400. Anonymous API reads of roles return 401. A missing or stale CSRF token or
forbidden company access returns 403. Demo HR belongs to company 1.

## Future route sketches

The routes below are proposals. Use the table above for current behavior.

Use appropriate GET requests for reads and protected commands for
state-changing operations.

Do not permit clients to arbitrarily assign a target referral state.

Potential routes:

Authentication:

- `/signup`
- `/login`
- `/logout`
- `/profile`

Demo:

- `/demo`
- `/demo/switch`
- `/demo/reset`

Inbox:

- `/inbox`
- `/notifications`

Companies and roles:

- `/companies`
- `/companies/{id}`
- `/companies/{id}/terms`
- `/roles`
- `/roles/{id}`
- `/roles/{id}/cases`

Invitations:

- `/invites`
- `/invites/{id}`
- `/invites/{id}/accept`
- `/invites/{id}/decline`
- `/invites/{id}/remind`

Connections:

- `/connections`
- `/connections/{id}/accept`
- `/connections/{id}/priority`

Referral cases:

- `/cases/{id}`
- `/cases/{id}/vouch`
- `/cases/{id}/disclosure`
- `/cases/{id}/consent`
- `/cases/{id}/accept-route`
- `/cases/{id}/decline`
- `/cases/{id}/withdraw`
- `/cases/{id}/timeline`

HR:

- `/hr/queue`
- `/cases/{id}/review`
- `/cases/{id}/shortlist`
- `/cases/{id}/interview`
- `/cases/{id}/offer`
- `/cases/{id}/join`
- `/cases/{id}/reject`

Use safe errors and appropriate validation feedback.

Derive the actor from the authenticated session.

Do not trust actor identity supplied by the client.

In the members profile, GET /api/session includes members=true. POST /api/register
requires CSRF and JSON username, password, name, email, optional mobile, role (Professional or HR) and company ID for HR requests. Usernames start with a
lowercase letter and contain 3–32 lowercase ASCII letters, digits or underscores.
Passwords require at least 15 code points and at most 72 UTF-8 bytes. Registration
creates a professional and private profile atomically. Expect 201, 400 for
invalid input or 409 for a taken name. Sign in separately with POST /api/login.

For members, GET /api/me/email reads the owner's synthetic mailbox. POST to
the same path with an address under example.test replaces its eight-digit
test code. POST /api/me/email/confirm with code consumes it. Ten minutes or
five guesses end a challenge. Only synthetic codes can be read this way.
Session JSON includes google. When enabled, GET /api/authorize/google starts
Google OIDC and /api/google/callback handles the response.

## Member pilot commands

- Registration returns a one-use code. POST /api/recover takes username, code
  and a new password. POST /api/me/recovery takes the current password.
  Both issue a replacement code. Keep codes out of logs.
- GET and POST /api/me/career read and replace owner-only details. Company
  requests never authorize HR tools. GET and POST /api/me/resume read and
  replace the current PDF. Upload JSON contains base64 data.
- GET /api/network supplies username, contacts, companies, open roles, cases
  and the owner's résumé revision. Query people, jobs and page are independent
  zero-based 50-row pages. POST /api/connections takes peer and action
  (invite, accept, decline, cancel or remove). A 422 blocks removal during
  active referrals. POST /api/network with a candidate string searches visible
  candidate names before pagination. It uses CSRF and keeps names out of URLs.
- POST /api/referrals takes referrer, company, optional job ID or title and
  optional HTTPS link, note and selected résumé revision. POST /api/referrals/act
  takes id and action. Propose also needs recipient and vouch. Approve requires email matching
  the current career address. Stale consent returns 412. Only the authorized
  HR recipient gets contactEmail after approval. GET /api/me/resume?referral=ID checks the session,
  case, recipient company, delivery and withdrawal on every request.

## Administration and alerts

GET /api/admin/overview?page=0 projects only granted sections, 25 rows per
page. POST /api/admin/request requires REVIEW_HR and a matching username,
company and request version. POST /api/admin/account requires MANAGE_ADMINS
and supports create, edit, disable and enable. POST /api/admin/password
requires the current and replacement passwords. Temporary logins have
password change access only. Audit rows require VIEW_AUDIT.

GET /api/notifications?page=0 returns ten recent member notices and the unread
total. POST /api/notifications/read takes an id scoped to the current owner.
In local Mailpit mode /api/me/email returns pending and mailpit flags and
never discloses the code.

## V12 handoffs

- GET /api/connections accepts lowercase username prefix and exclusive
  after cursor. Up to 12 unconnected matches return peer and name.
- POST /api/network adds lane (all, candidate, first or second). Authorization
  and filters apply before pagination.
- New clients send share=true to include the application snapshot and
  selected résumé for authorized professional reviewers. Missing flags
  preserve legacy scope. Advance=true requires the displayed career email.
- After accept, Referrer 1 may propose HR directly or delegate with recipient
  and vouch. Stepwise mode enters handoff until the candidate calls
  approveSecond. Advance mode goes directly to invited. Referrer 2 may
  decline or accept to enter routing, then propose a connected HR member.
  Stepwise delivery requires approve. Advance delivery happens on propose.
- Withdrawal revokes linked notices, deletes the document copy and sends
  unlinked notices to prior reviewers only. Bell items include delivery
  (OFF, PENDING, SKIPPED, FAILED or SENT).

## Hiring desk (V13)

- GET /api/referrals/history accepts referral and an optional exclusive
  before event ID. The newest 20 actions appear first. A case outside the
  caller's authorization returns 404. Earlier cases may have an empty list.
- POST /api/referrals/act supports screen, interview (future epoch milliseconds
  in at), offer and hire alongside the original commands. Repeating interview
  reschedules it. Invalid transitions and failed commands create no history.
- Only HR can POST to /api/hr/queue with search, filter, zero-based page and
  local day start and end in epoch milliseconds. Returns up to 50 active
  delivered applications, more and counts across the search. Filters include
  all, due, today, held and active review stages.
- POST /api/hr/priority takes an active case id and priority 1–5. The server
  determines the final referrer and owner. POST /api/hr/follow-up takes id
  and at in epoch milliseconds. Use null to mark complete. Both require
  current HR membership at the company and ownership of the delivered case.

## Referral trust (V14)

- POST /api/invitations requires a professional session and CSRF. Create
  with action=create, company and title. The response is the one-time token
  in plain text. Claim with action=claim and token. Cancel with action=cancel
  and id as owner. The network response contains only the caller's drafts.
  Pass invitation with a matching connected referrer, title, company and
  share=true to POST /api/referrals. A failure rolls back draft consumption.
- POST /api/connections supports priority (1–5) on accept or action=priority
  for the HR owner's accepted professional contact. Other contacts see no score.
- Attempt limits return 429. The résumé endpoint requires a clean local scan
  on POST and GET. A detection returns 422 and scanner errors return 503.

## Referral deadlines (V15)

No new public routes. The existing notification list carries generic
deadline and expiry titles. The candidate's timeline uses operation
`expire`, stage `expired` and reserved actor `[system]` at the deadline.
The private scheduling marker never appears in the API. A late command
remains invalid even if the scheduled job has not yet processed the case.
