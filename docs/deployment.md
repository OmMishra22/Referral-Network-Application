# Release plan

The current remote demo is an authenticated, owner-only cloud preview. The UI
uses port 5173 and proxies Spring Boot on loopback. After sleep, check MySQL,
Spring Boot and the preview listener. Use only the assigned preview hostname
in Vite's allowed hosts. Keep passwords and personal preview URLs out of Git.
GitHub Actions runs verification only. Only a fictional Vercel deployment is authorized.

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

## Vercel feedback build

Import the GitHub repository at its root with Node 24. The root vercel.json
builds the self-contained fictional walkthrough into walkthrough/index.html.
It includes no working account API. Keep secrets out of the project. Git
integration can update the production branch on pushes to main and create branch
previews. Verify access controls on every URL before enabling any private rollout.
Spring Boot and MySQL require a separate runtime for authenticated use.
