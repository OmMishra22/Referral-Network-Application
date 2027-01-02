# Four-account judge demo

This runs the real Java application on a disposable MySQL database. Each
judge should run a separate installation. Use fictional details and harmless
test PDFs only. Never share the application or database with real members.

Open Connections as HR to find Ben Taylor under Connected. Five fictional decided referrals produce a starting credibility score of 52. Noor Ali starts as New. Fresh judge databases include this history.

## Start on Windows

With Docker Desktop running, open PowerShell at the repository root. Use
JDK 21 and Node 24. Use a new terminal without pilot environment overrides.
The following settings are for this terminal only.

```powershell
$env:SPRING_DATASOURCE_PASSWORD = [guid]::NewGuid().ToString('N')
$env:MYSQL_ROOT_PASSWORD = [guid]::NewGuid().ToString('N')
$env:SPRING_PROFILES_ACTIVE = "members,judge"
docker compose up -d --wait clamav
docker compose -p referral-judge -f compose.judge.yaml up -d --wait
npm --prefix frontend ci
npm --prefix frontend run build
.\mvnw.cmd spring-boot:run
```

Open [the local judge app](http://localhost:3015/login) in separate browser
profiles, or sign out between steps. Choose one of the four fictional accounts with a single click. The dedicated database runs on port 3315 and is erased when
the judge database container stops. Keep the same environment while it runs.

| Sign in as | Try this |
|---|---|
| `judge_candidate` | Choose Ben, Maple Studio and Backend engineer. Optionally attach a test PDF. Leave review at each handoff selected. |
| `judge_first` | Accept, select Via Referrer 2, choose Noor and add a first-hand vouch. |
| `judge_candidate` | Review Noor and approve Referrer 2. |
| `judge_second` | Accept under Referrer 2 and select Maya as HR. |
| `judge_candidate` | Review Maya and the email shown. Approve the delivery. |
| `judge_hr` | Inspect the application, vouch and email. Leave the case active. |
| `judge_candidate` | Withdraw. Both referrers and HR receive a generic notice and lose access. |

Repeat with advance consent. The candidate review steps are skipped. Ben
can also choose Direct to HR. Approval of advance consent still requires
an eligible route and a first-hand vouch. The judge profile alone does not
send email. Follow [the member guide](member-pilot.md) for Mailpit.

Stop Java with Ctrl+C. To discard this disposable judge session, run
`docker compose -p referral-judge -f compose.judge.yaml stop db`.
This leaves the regular pilot's volume untouched. The seed only runs on
an empty member table in referral_judge under the non-hosted judge profile.

For fictional cases, approved membership at the target company qualifies HR
for delivery. Real onboarding requires company verification and a record of
applicable terms acceptance.

## Release rehearsal

Build the React bundle and Spring Boot JAR from the same revision. Start
local ClamAV on port 3310 and wait for its health check. Install Chromium
and Python Playwright for the browser rehearsal. Run from the repository
root on a system with Bash, Docker Compose, curl, Python and Java 21.

```bash
bash scripts/rehearsal/check.sh target/referral-network-0.1.0-SNAPSHOT.jar
```

The runner creates a fresh judge database, creates and withdraws fictional
requests, starts a local Mailpit capture after an SMTP outage and stops the
disposable services on exit. It uses ports 3015, 3315, 1053 and 8053.
