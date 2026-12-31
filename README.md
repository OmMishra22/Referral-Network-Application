# Referral Network

[Try the fictional demo](https://referral-network-application.vercel.app/#demo) · [Challenge checklist](docs/competition/challenge.md) · [What verification means](docs/verification.md)

To run offline with Node 24, run `npm --prefix frontend ci` followed by
`npm --prefix frontend run walkthrough`. Open `frontend/walkthrough.html`.
For the full local Spring Boot and MySQL flow, use the [judge setup](docs/judge.md).

[Windows commands](docs/windows-commands.txt) · [29 local practice accounts](docs/practice-accounts.txt) · [Competition records](docs/competition/evidence-pack.md)

For fictional scenarios run `java scripts/Practice.java build` from the repository root with Docker Desktop, JDK 21 and Node 24. Wait for **Practice ready**. Open http://127.0.0.1:3016/login and read the generated account sheet at `%USERPROFILE%\.referral-network\practice-logins.txt`. This is a separate database from your regular member app.

**Member pilot · direct and two-hop referrals, per-application consent and Mailpit**

[Try the HR hiring desk and case timeline](docs/member-pilot.md#try-the-hiring-desk)

[Start an isolated judge demo with four connected accounts](docs/judge.md)

[Run the Windows / IntelliJ test with three accounts](docs/member-pilot.md).
For the first admin, follow the [one-time setup](docs/member-pilot.md#update-an-existing-local-build).
Sign in as `admin.owner` to review HR requests and delegate admin grants.
Start ClamAV for PDF uploads and downloads with `docker compose up -d --wait clamav`. Back up local MySQL before applying migrations.
Use `members,mailpit` for local test email, member notifications and referrals. Use fictional details only. The owner tested the private Vercel develop preview against Spring Boot and MySQL on AWS. Public production remains a fictional walkthrough. See the [AWS runbook](docs/deployment.md#aws-pilot).

| What you can try | Where the data goes |
|---|---|
| Sign in as Professional or HR, edit a profile, connect, route real pilot requests, post roles and review tasks | Spring Boot and MySQL store synthetic account activity. |
| Explore referral decisions, consent, handoffs, withdrawal and reporting | The walkthrough runs in one browser tab with fictional examples. It sends no real applications or invitations. |

There are two account types. A professional can apply for one job, vouch for
someone else or help connect them with HR. Referrer 1 and Referrer 2 are positions within a case. Use fictional data only.

## Try the dashboard

Open the [fictional walkthrough](https://referral-network-application.vercel.app/#demo)
or append `#demo` to the local URL. It uses the same React inbox, hiring desk,
connections and report components as the private app. The compact guide
opens three independent examples. Approve the Product designer handoff,
vouch for the Frontend engineer and mark the QA offer hired. Switch to
**Candidate · @asha** to see the highlighted result. Each participating
referrer can open Hired, Rejected or Closed to see name, role, company and
decision date. Use **HR → Connections** for priorities and Find people.
Tap **Match rank** for the private breakdown.

This rehearsal simulates selected actions in memory. Scores are illustrative.
The scenarios are independent examples, including simultaneous cases that
would face capacity or company restrictions on the server. Reload to reset.
Use practice accounts for actual policy, file, email, identity and invitation
tests. P17 includes a masked HR handoff for `try_consent`, a private second
referrer for `try_handoff` and scored `try_source` on fresh practice setups.

Select **Reports** in the walkthrough or in either signed-in workspace. Pick
Daily, Weekly or Monthly, change periods with the arrows and filter by task type.
Select a bar to inspect that interval and export its breakdown as CSV. Use **Print / PDF** to save the charts with the
current filters. CSV is a plain-text table. The
walkthrough includes fictional history. Signed-in reports count new profile
changes and HR role posts from migration V3 onward. Each login shares its
activity with anyone using that same sample account.

For a portable demo with Node 24 only, run `npm --prefix frontend ci` followed by
`npm --prefix frontend run walkthrough`. Open `frontend/walkthrough.html` in a
browser that allows local files. It contains no passwords, sessions or server data.
See the [dashboard design and coverage](docs/design/dashboard.md).

## Access and automated checks

Vercel builds the React client and an owner-gated API proxy. A working login
also requires a separate running Java service and MySQL database. Follow the
[private pilot guide](docs/deployment.md) for configuration and Google sign-in.
Use the portable walkthrough for offline testing.

[GitHub Actions](.github/workflows/verify.yml) verifies pull requests and pushes
to develop and main on a disposable runner. It starts MySQL, runs the verification
script, probes the packaged app and builds the portable demo. It does not publish
a website or use the private preview's database.

## Local Milestone 1 demo

Spring Boot serves the compiled React application and API on one origin. Docker runs
MySQL. Install JDK 21 with javac, Node.js 24 with npm, Docker Compose v2, Python 3
(for documentation checks) and Bash. Use a private
machine with ports 3307 and 3000 available. This demo seeds two fictional companies
and uses two in-memory sample logins. Enter synthetic data only.

Choose distinct local passwords of at least 16 characters when prompted. Keep the same database credentials
when restarting with the same volume. Store them privately outside the repository.

```bash
read -rsp 'Local MySQL root password: ' MYSQL_ROOT_PASSWORD && echo
read -rsp 'Local application database password: ' SPRING_DATASOURCE_PASSWORD && echo
export MYSQL_ROOT_PASSWORD SPRING_DATASOURCE_PASSWORD
read -rsp 'Sample HR password: ' DEMO_HR_PASSWORD && echo
read -rsp 'Sample professional password: ' DEMO_PROFESSIONAL_PASSWORD && echo
export DEMO_HR_PASSWORD DEMO_PROFESSIONAL_PASSWORD
docker compose up -d --wait db
./scripts/verify.sh
java -jar target/referral-network-0.1.0-SNAPSHOT.jar
```

Open `http://127.0.0.1:3000/login`. Select HR and post a sample job title.
Restart the jar and check that it remains in the latest ten roles. Sign out and
switch to Professional. The HR page at `/companies/1/roles` should now return 403.
The database probe at `/health` returns UP on success. Stop Java with Ctrl+C and
use `docker compose stop db` to preserve the database. Rerun only the startup
commands with the same environment to resume.

The verification script installs the locked frontend dependencies, tests browser-side state transitions, type-checks
TypeScript, builds React, runs the Java and MySQL tests, packages the application
and checks documentation. Build the frontend before packaging. Maven copies
`frontend/dist` into the jar and does not run npm by itself.

## Isolated installations and signup pilot

After the build, use [the packaging and rollback guide](docs/deployment.md).
To test signup, start a separate local database and app from the repository
root with the passwords set above and JDK 21 on PATH.

```bash
SPRING_PROFILES_ACTIVE=members ./scripts/workspace.sh pilot 3123 3323
```

Open `http://127.0.0.1:3123/login#signup`. Use a test username and a unique
test password. Copy the signup link or draft an invitation in your email app.
Open the link in another browser profile to test a second account. Loopback
links work only on the same machine. A general invitation grants no privileges.
The members profile disables sample logins. Use a separate database per mode.
Before internet access, complete the [security checklist](docs/security.md).

## Developing the UI

With the backend running, use `npm --prefix frontend run dev` in another terminal.
Open `http://127.0.0.1:5173`. Vite proxies API requests to Spring Boot and refreshes
the UI on edits. Keep the development server local. Rebuild with the verification
script before testing the packaged jar again.

- `npm --prefix frontend run check` checks frontend types after installation.
- `./mvnw test` runs the fast policy tests.
- [Follow a React interaction](frontend/README.md) from the form to the database.
- [Current API](docs/api/README.md) covers the sample workflow. See the [pilot flow](docs/member-pilot.md) for member actions.

## Project records

- Start with the [delivery plan](PLANS.md) and [current checkpoint](docs/progress.md).
- Review the [business rules](docs/business-rules.md) and [decision register](docs/decisions.md).
- See [contributor workflow](CONTRIBUTING.md), [agent instructions](AGENTS.md) and [changes](CHANGELOG.md).
- Follow the [Codex Evidence Pack](docs/competition/evidence-pack.md) and [demo plan](docs/competition/demo-script.md).
