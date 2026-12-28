# Test a direct referral on Windows

Use fictional accounts and PDFs. You need three browser profiles or three
different browsers. Incognito windows in the same browser can share cookies.

## Update an existing local build

Stop the old app in IntelliJ. Keep your existing MySQL volume and passwords.
Back up your test database before applying Flyway V6 through V9. From the
repository root in the IntelliJ PowerShell terminal, with JDK 21 and Node 24,
use the same environment variables as your previous member build.

```powershell
git switch develop
git pull --ff-only origin develop
docker compose up -d --wait db
npm --prefix frontend ci
npm --prefix frontend run build
$env:SPRING_PROFILES_ACTIVE="members"
.\mvnw.cmd spring-boot:run
```

Open [the local member app](http://localhost:3000/login). If you use the
IntelliJ Run button instead, put the profile and datasource password in that
run configuration. Keep credentials outside shared project files. Use the
same hostname throughout. Use a separate database for the default sample mode.
For rollback, restore the previous build and its pre-upgrade backup on a
separate database. Check health and login before switching over.

## Try the workflow

1. Sign up as two Professionals and one HR applicant. For example, use
   `candidate_demo`, `referrer_demo` and `recruiter_demo`. Choose Maple Studio
   for HR. Save each one-time code separately. Existing password accounts
   can generate their first code from **Workspace → Replace recovery code**
   using the current password. **Forgot password?** rotates the code and
   invalidates old sessions. A lost password and lost code cannot be recovered
   through the simulated mailbox. Google identities use Google recovery.
2. As the database owner, check the test applicant and company, then run this
   in another terminal at the project root with the same Compose environment.

   ```powershell
   .\scripts\approve-hr.ps1 -Username recruiter_demo -Company 1
   ```

   Company 1 is Maple Studio and 2 is Cedar Works. Alternatively, in a MySQL
   console connected to the pilot schema, set
   `SET @member='recruiter_demo', @company=1;` then run
   [the approval SQL](../scripts/approve-hr.sql) in that session. Expect one
   approval. This is manual test authorization. No real employer is verified.
   Sign out and sign in again as the approved user. Post a role if desired.
3. In **Workspace → My network**, send a connection by username from candidate
   to referrer and from referrer to HR. Have each recipient accept. Incoming
   and sent connections make **Inbox** appear. Refresh on window focus or
   wait up to 30 seconds. A signup link does not establish a connection.
4. As candidate, edit your profile, add career details and optionally upload
   a fictional PDF under **Private résumé**. Under **Ask for a referral**,
   choose the connected professional, company and a role. Select a posting
   by RN number or enter a target role with an optional HTTPS job link.
   Check the PDF box only if the named HR recipient should later receive it.
   The referrer sees name, username, company, role, vacancy and note.
5. In the referrer's **Inbox**, accept, choose a connected HR member of that
   company, and write a first-hand vouch. The candidate reviews the HR
   account, company, headline, application, vouch and optional frozen PDF.
   Decline to stop or approve to deliver. HR sees nothing about this case
   until approval. A replacement upload never updates a sent request.
6. HR can hold, reject or shortlist and close. The pilot hold is 24 hours
   with manual review when it ends. Earlier deadlines still apply. Withdraw
   as the candidate, refresh HR and check that access was revoked. Copies
   already viewed or downloaded cannot be recalled. Reports track actions
   per account without application contents.

## Google and hosting

Only a configured Google Web OAuth client can sign in. Register
`http://localhost:3000/api/google/callback` in Google Cloud and add the owner
as a test user. In the private IntelliJ run environment set
`GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`,
`PILOT_PUBLIC_ORIGIN=http://localhost:3000` and
`SPRING_PROFILES_ACTIVE=members,google`. Restart. Keep the same frontend origin
for launch and callback. Google creates a separate account even when email
matches. Set your name and request HR in Workspace if needed.

Vercel builds the UI and proxy. The separate [host checklist](deployment.md)
covers MySQL and Spring Boot. Keep external access disabled until configured
and verified. Do not upload real résumés. The pilot checks PDF signatures and
size only. Malware scanning, delivery email, real HR checks, rate limiting,
file retention policy and public launch are outstanding.
