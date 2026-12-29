# Release plan

The original cloud preview denied the owner access. The UI
uses port 5173 and proxies Spring Boot on loopback. After sleep, check MySQL,
Spring Boot and the preview listener. Use only the assigned preview hostname
in Vite's allowed hosts. Keep passwords and personal preview URLs out of Git.
GitHub Actions runs verification only. The authenticated pilot requires a separate API host and database.

The [local demo](../README.md) runs a host JVM with a Compose database. A local archive is available from the packaging script. Target a ₹0 Docker Compose package with pinned images, environment
configuration, MySQL, Flyway and a health check. Seed resettable synthetic workspaces
and capture mail locally. Keep real credentials and personal data out of images and logs.

Before release, test a clean start, migration, health response, role login, persistence
after restart and the [demo](competition/demo-script.md). Record exact verified commands
in the README. Rehearse rollback on disposable data using the previous image and a
compatible schema or a verified pre-migration backup. Confirm health and access again.

Use public hosting only after checking cost, card requirements, sleep, storage,
secrets and contest-window availability. Keep a downloadable runnable release.

## Local packaged workspaces

After verification, run `./scripts/package-demo.sh`. Keep the resulting
`target/referral-demo.tar.gz` alongside the commit ID and a database backup.
The archive contains the combined application jar, Compose definition, launcher
and runbook. It excludes credentials, databases and the development server.

Extract each version into a separate directory. From the extracted directory
export the four passwords described in the README. Use separate credentials,
a distinct lowercase workspace name and two unused ports for each tester.
Run `./scripts/workspace.sh alpha 3121 3321` and open
`http://127.0.0.1:3121/login` on that machine. For a second tester use
`./scripts/workspace.sh beta 3122 3322` with their own environment. Each
installation has a separate MySQL volume and session cookie name. Keep the
database port and credentials stable for each project. This is local isolation
per installation. Never share the same demo installation among judges.

Stop the foreground Java process with Ctrl+C. Stop its database without
deleting the volume with `docker compose -p referral_demo_alpha stop db`.
Restart using the same name, ports and credentials. Confirm that /health returns
UP and the saved profile persists. For an additive, backward-compatible change,
stop Java and pass the previous jar's absolute path as the fourth argument.
Verify health, sign-in, stored profile and denied professional access to HR.
For incompatible migrations restore the pre-upgrade backup to a separate database
and validate it before switching traffic. Never edit applied migrations.

## Private Vercel pilot

The connected GitHub project is referral-network-application. Use the repository
root with Node 24. Vercel builds frontend/dist and serves api/relay.mjs. The
static assets and synthetic walkthrough remain readable unless protected by the
Vercel project. All account calls require HTTP Basic with user `owner` plus
an independent Spring Security session after login. A missing configuration
returns 503. Never publish personal records in this pilot.

1. Choose a zero-cost, persistent MySQL 8.4 database and an HTTPS Docker host
   after checking quotas, sleep, billing and data retention. Use a dedicated
   empty schema and a user restricted to it. The container runs Flyway. Configure
   `PILOT_JDBC_URL` with certificate validation (sslMode=VERIFY_IDENTITY),
   `PILOT_DB_USER`, `PILOT_DB_PASSWORD` and a random `PILOT_PROXY_KEY` of at
   least 32 characters on the API host. Deploy the root Dockerfile with
   `SPRING_PROFILES_ACTIVE=members,hosted`. Route to PORT (default 3000).
   Keep one instance for in-memory sessions. Health should return UP. Direct
   /api/session calls without the key should return 403.
2. In Vercel set server-only `PILOT_API_ORIGIN` to the API's HTTPS origin
   without a trailing slash, the matching `PILOT_PROXY_KEY` and a separate
   random `PILOT_PASSWORD` of at least 20 characters. Limit Preview secrets
   to trusted branches. Never use VITE_ prefixes. Redeploy after setting them.
   When prompted, use owner and the pilot password, then use an application
   login. Ensure preview protection and do not enable production account access
   until [acceptance checks](testing.md) pass.
3. To enable Google, register the exact public frontend URL followed by
   `/api/google/callback` as a Google Web OAuth redirect URI. Limit the OAuth
   testing audience to the owner. Set `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`
   and `PILOT_PUBLIC_ORIGIN` (frontend HTTPS origin, no trailing slash) on
   Spring Boot and activate `members,hosted,google`. Use a stable branch URL.
   A different origin needs its own callback and environment.
4. Test the hosted path before promotion. Git pushes to Vercel update the UI
   and proxy. The Java host needs a separate Git integration for backend
   updates. If a rollout fails, remove the proxy secrets, redeploy and restore
   the last verified builds. Preserve the database backup before V5.
