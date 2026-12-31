# Test a direct referral on Windows

Use fictional accounts and PDFs. You need three browser profiles or three
different browsers. Incognito windows in the same browser can share cookies.

## Update an existing local build

Stop the old app in IntelliJ. Keep your existing MySQL volume and passwords.
Back up your test database before applying Flyway V6 through V15. From the
repository root in the IntelliJ PowerShell terminal, with JDK 21 and Node 24,
use the same environment variables as your previous member build.

```powershell
git switch develop
git pull --ff-only origin develop
docker compose --profile mailpit up -d --wait db mailpit clamav
npm --prefix frontend ci
npm --prefix frontend run build
$env:SPRING_PROFILES_ACTIVE="members,mailpit"
$secret = Read-Host 'Choose the first admin password' -AsSecureString
$env:PILOT_ADMIN_PASSWORD = [System.Net.NetworkCredential]::new('', $secret).Password
try { .\mvnw.cmd spring-boot:run } finally { Remove-Item Env:PILOT_ADMIN_PASSWORD }
```

Choose a unique password of at least 15 characters and at most 72 UTF-8
bytes. The first run creates **admin.owner** only when there are no admins.
After that, omit the prompt and password lines and just run
`.\mvnw.cmd spring-boot:run` with the profiles above. Changing the environment
variable later cannot reset an account. Existing member accounts and pending
HR applications carry over. Keep the same Compose project and database.

Open [the local member app](http://localhost:3000/login). If you use the
IntelliJ Run button instead, put the profiles, first-run admin password and datasource password in that
run configuration. Keep credentials outside shared project files. Use the
same hostname throughout. Use a separate database for the default sample mode.
For rollback, restore the previous build and its pre-upgrade backup on a
separate database. Check health and login before switching over.

## Try the workflow

1. Sign up as two Professionals and one HR applicant. For example, use
   `candidate_demo`, `referrer_demo` and `recruiter_demo`. Choose Maple Studio
   for HR. Save each one-time code separately. Existing password accounts
   can generate their first code from **Profile → Replace recovery code**
   using the current password. **Forgot password?** rotates the code and
   invalidates old sessions. A lost password and lost code cannot be recovered
   through the simulated mailbox. Google identities use Google recovery.
2. In a separate browser profile, sign in as `admin.owner` with the password
   you chose. Select **HR requests**, verify the username and company and
   select **Approve** or **Decline**. Approvals apply to the reviewed company.
   Sign out and sign in again as the applicant to open HR tools. Post a role
   if desired. A declined applicant remains a Professional and can request
   HR again under **Career profile**. No real employer is verified here.
3. In **Profile → Connections**, find a username and send an invite from candidate
   to referrer and from referrer to HR. Have each recipient accept. Incoming
   and sent connections make **Inbox** appear. Refresh on window focus or
   wait up to 30 seconds. A signup link does not establish a connection.
4. As candidate, edit your profile, add career details and optionally upload
   a fictional PDF under **Private résumé**. Under **Ask for a referral**,
   choose the connected professional, company and a role. Select a posting
   by RN number or enter a target role with an optional HTTPS job link.
   The PDF and professional snapshot are shared with each authorized
   reviewer, starting with Referrer 1. Choose stepwise or advance consent.
5. In the referrer's **Inbox**, accept, choose a connected HR member of that
   company, and write a first-hand vouch. The candidate reviews the HR
   account, company, headline, application, vouch and optional frozen PDF.
   Check the email shown. Approve to share that address with the named HR
   member or decline to stop. Mobile stays private. HR sees nothing about this case
   until approval. Advance consent authorizes automatic delivery to the
   selected eligible recipient. A replacement upload never updates a sent request.
6. HR can hold, reject or shortlist and close. The pilot hold is 24 hours
   with manual review when it ends. Earlier deadlines still apply. On a separate active case, withdraw
   as the candidate, refresh HR and check that access was revoked. Copies
   already viewed or downloaded cannot be recalled. Reports track actions
   per account without application contents.

## Delegate safely

Admin is a separate sign-in identity with no public signup. From **Administrators**
enter a suffix such as `reviewer` and a unique temporary password. Give that
person their username `admin.reviewer` and password privately. They must
replace the password and sign in again before they can act.

| Permission | Scope |
|---|---|
| Review HR requests | See name, handle and requested company, approve or decline |
| Manage admins | Create, change permissions, disable and re-enable other admins. This powerful grant can delegate all permissions. |
| Read audit history | See time, actor, operation, affected account and relevant company |

Changes invalidate affected admin sessions. No admin can disable or edit
their own grants. No admin deletion endpoint exists. Keep a second trusted
manager for continuity. Member recovery codes do not work for staff accounts.
Admin actions do not provide access to applications, profiles or résumés.

## Test local email

Use addresses such as `candidate@example.test` on signup. Only addresses
under `example.test` receive local test mail. Open [Mailpit](http://localhost:8025)
on the computer running Docker. The local inbox is shared by all test
accounts and has no login. Do not expose it or use real data.

- Look for the welcome message. In **Profile → Email verification**, send
  a test code, read it in Mailpit and enter it in the application. It lasts
  ten minutes and allows five attempts. This never grants permissions.
- Approve an HR request, connect accounts and send a referral. Check each
  recipient's bell and test mailbox. The proposed HR recipient should have
  no referral message until candidate approval. The bell polls every 30
  seconds while visible and updates when opened. Selecting an item marks
  it read and opens its destination. Inbox counts and filters cover the
  current page of up to 50 cases.
- To avoid a conflict with another Mailpit installation adjust
  `MAILPIT_SMTP_PORT` for both Docker and Java, and `MAILPIT_UI_PORT`
  for Docker. Open the chosen UI port manually. Defaults are 1025 and 8025.
  Both ports bind to loopback. The members profile alone keeps the original
  simulated mailbox. Add `mailpit` only for local testing.

## Google and hosting

Only a configured Google Web OAuth client can sign in. Register
`http://localhost:3000/api/google/callback` in Google Cloud and add the owner
as a test user. In the private IntelliJ run environment set
`GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`,
`PILOT_PUBLIC_ORIGIN=http://localhost:3000` and
`SPRING_PROFILES_ACTIVE=members,google`. Restart. Keep the same frontend origin
for launch and callback. Google creates a separate account even when email
matches. Set your name and request HR in Profile if needed.

Vercel builds the UI and proxy. The separate [host checklist](deployment.md)
covers MySQL and Spring Boot. Keep external access disabled until configured
and verified. Do not upload real résumés. The pilot uses local ClamAV for uploads and downloads. Real
email delivery, employer checks,
file retention policy and public launch are outstanding.

## Test the referral safeguards

- Cancel a sent invitation, send it again and accept. Remove the connection
  from either side before opening a case. Reconnect to test the active guard.
- Type part of a label into a dropdown. Choose a match by click or arrow
  keys and Enter. The options come from the loaded page. Search the Inbox
  by candidate name across pages. The separate case search refines this page.
- Repeat a request with different casing or spacing. Check that it takes
  one slot. Try removing a connection in use and verify it stays connected.
- Approve a fictional email, edit the profile, and check that only the named
  HR recipient sees the earlier address. Reject or close and check that
  Withdraw disappears. The company block and HR history should remain.

See [local data and scaling](architecture/storage.md) before testing with files.

## If Mailpit is empty

Run `docker compose --profile mailpit ps` and confirm that both services are
healthy. In IntelliJ's Spring Boot run configuration set active profiles to
`members,mailpit`. Restart the app and check the startup log for both profiles.
Docker's Compose profile and Spring's profiles are independent.

Use a fresh event. The bell shows delivery status for each notification.
OFF means Mailpit was disabled at creation. SKIPPED means the recipient
needs an eligible address under Profile → Career profile. Use a fictional
address such as `referrer@example.test`. The verification form has its own
address. Changing it does not change the notification address. Earlier
disabled or skipped events are not replayed. PENDING means queued or retrying.
FAILED means check the SMTP service and port. SENT confirms SMTP acceptance.

## Password reset code and test environment

The code shown once after password signup is a single-use backup for
**Forgot password?**. Save it privately. It is separate from the short
Mailpit verification code. Resetting the password invalidates earlier
sessions and replaces the recovery code. To replace a lost code while
signed in, use **Profile → Replace recovery code** with your password.
Google-only accounts use Google recovery.

The test environment label identifies this build. It does not certify a
deployment as access-restricted. Use fictional details and documents.
The browser walkthrough has no account server. See [hosting](deployment.md)
for the additional services needed by Vercel.

## Try the hiring desk

Back up before V13. Deliver a fictional referral and sign in as the named HR.
In Workspace, open the row and adjust the final referrer's priority. Set a
follow-up for today, choose Follow up and mark it done. Start screening,
schedule an interview in local time and check the candidate timeline.
After the scheduled start choose **Attended** or **No-show** and then
record an offer and confirm hiring. Rescheduling requires another decision. Past decisions stay in the Inbox for
the candidate and receiving HR. Referrers lose access when a case ends.

The desk tracks appointments and outcomes inside the app. Arrange the
meeting and send the actual offer separately. Existing cases only have
history for events recorded since V13. The HR Workspace uses private
ordering. The general Inbox remains a shared activity view.

## P14 testing

- In Workspace, use **Invite referrer** with a company and role. Copy the
  single-use link into a second browser profile, register or sign in and
  check the sender, target company and role before requesting the connection. In the original account, verify the username,
  accept in Inbox, then use **Workspace → Review and send**. The final
  action shares the selected snapshot. General signup remains in Connections.
  Cancelling an invitation leaves any independent connection request in place.
- As HR, choose priority before accepting a professional. Change it later
  under **Connections**. Check the hiring desk for the same value.
- Schedule or reschedule an interview. The candidate should see **Needs you**
  and **Upcoming** until the start time. Both referrers get the outcome in
  the bell after HR decides. The notification omits case and personal details.
- Start Docker Desktop with enough memory for ClamAV (allow several GB).
  The scanner listens on loopback port 3310. Use `docker compose logs clamav`
  to check signature freshness and `docker compose ps` for readiness.
  An unavailable scanner blocks PDF uploads and downloads. Previous copies
  are checked at download. A clean scan cannot guarantee a safe PDF.

## P15 deadline checks

Use fictional cases. In the last 24 hours of a referral step, check the
responsible user's bell and Inbox. The candidate can still remind Referrer 1
once during the vouch step. There is no timer reset. After expiry the
candidate sees an expiry notice and a System entry at the deadline. The
referrer loses access even before the scheduled sweep. The worker starts
after 15 seconds and takes up to 100 due cases every 30 seconds, retrying
busy rows. A backlog may take multiple sweeps. Local Mailpit requires the
mailpit profile. The private AWS pilot uses in-app notifications only.
