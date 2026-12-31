# Private pilot and release plan

**Standing freeze under D34.** No AWS uploads, deployments, writes or
private relay calls. Keep the workflow blocked. The AWS sections below are
historical and for reference only.

## AWS pilot

On 30 December 2026 the owner reported working registration, login and
persistence across an application restart. The private Vercel **develop**
preview reaches the Java service through DuckDNS and Caddy. Production
continues to serve the fictional walkthrough. Keep hostnames, addresses,
credentials, backup files and raw terminal output outside the public repo.

### Reproduce the host layout

1. Confirm current AWS credit, storage, public IPv4 and traffic costs before
   provisioning. Use a single Ubuntu EC2 host, SSH restricted to the operator,
   and public HTTP/HTTPS only. Install Java 21 JDK, unzip, Git, Docker Compose
   and Caddy. Check a separate encrypted EBS filesystem by UUID. Mount it at
   `/srv/referral-data` and verify with `findmnt --mountpoint /srv/referral-data`.
   Never initialize an existing data disk. Stop if the expected mount is missing.
2. Keep the private environment and overrides in a mode 700 directory
   `~/.config/referral-network`, files mode 600. Preserve the existing
   Compose project and passwords. The private override used with
   [compose.yaml](../compose.yaml) has the following shape.

```yaml
services:
  db:
    restart: unless-stopped
    volumes:
      - type: bind
        source: /srv/referral-data/mysql
        target: /var/lib/mysql
        bind:
          create_host_path: false
  clamav:
    restart: unless-stopped
```

3. On first setup create the mysql subdirectory on the mounted filesystem.
   From the reviewed checkout run the following only after checking the mount
   and the private Compose environment. Confirm the database and scanner bind
   to loopback ports 3307 and 3310. Check signature freshness separately.

```bash
config="$HOME/.config/referral-network"
mountpoint -q /srv/referral-data &&
  sudo docker compose -f compose.yaml -f "$config/compose.aws.yaml" \
    --env-file "$config/pilot.env" up -d --wait --wait-timeout 300 db clamav
```

4. Build a reviewed CI-passing revision in a separate build directory before
   replacing a running artifact. Use the repository root with Node 24, or
   mount the entire checkout into a Node container. Tests read root files
   including api/relay.mjs and vercel.json. Keep Maven's ZIP checksum intact.
   Never run integration tests against the pilot database.

```bash
git rev-parse HEAD
npm --prefix frontend ci
npm --prefix frontend test
npm --prefix frontend run build
./mvnw -DskipTests package
sha256sum target/referral-network-0.1.0-SNAPSHOT.jar
```

5. Use a non-root systemd service named `referral-network` with the built
   JAR, private app.env, `RequiresMountsFor=/srv/referral-data`, Docker
   and network ordering, and restart on failure. Use profiles
   `members,hosted` and explicitly set `SERVER_ADDRESS=127.0.0.1` and
   `PORT=3000`. The hosted profile otherwise listens on all interfaces.
   Use the pilot JDBC credentials and proxy key below. Keep the bootstrap
   password separate from the gateway login. Verify application admin access
   before retiring bootstrap credentials.
6. Point DuckDNS to the current public address. Configure Caddy to reverse
   proxy the hostname to 127.0.0.1:3000. Validate its configuration and
   trusted HTTPS without disabling certificate checks. Check DNS again after
   any stop/start. Run [the read-only host checks](../scripts/pilot-status.sh)
   from the checkout. Compare the on-disk JAR digest and revision with the
   build record. Neither proves which JAR a running JVM loaded.
7. Use the Preview configuration below, restricted to trusted develop.
   Redeploy that branch after changing variables. Confirm a fresh browser
   receives the owner challenge before Spring sign-in. Keep Production and
   untrusted previews free of pilot credentials.

### Updates and recovery

Vercel updates the UI and relay on pushes. GitHub Actions verifies code.
Neither installs a JAR on EC2. Before upgrading, identify the deployed
revision, preserve the old artifact, back up MySQL and compare SHA-256 of
the compressed dump on the server and off-host. Run `gzip -t` and restore
into a separate disposable MySQL 8.4 database with isolated credentials.
Check Flyway history, sample login, case counts and an authorized document
download against that copy. Never restore over the live database for a drill.
After a planned rollout, restart the service, check the mount, containers,
local health, HTTPS and sign-in. If a migration prevents rollback, stop writes
and restore the matching backup and build in isolation before switching.
For a small trusted dump, run the [isolation check](../scripts/check-restore.sh)
on a separate machine with Bash, Docker, OpenSSL, gzip and GNU sha256sum.
Pass a SHA-256 recorded independently on the source host. Keep the dump
outside the checkout. This starts a temporary MySQL 8.4 instance with no
network or host data mount, capped at 2 GiB of in-memory database storage.
It prints counts and migration status. Compare with the original. It does
not exercise application login or download and stops the container on exit.

```bash
scripts/check-restore.sh "$BACKUP" "$EXPECTED_SHA256"
```

See [pilot acceptance](testing.md#private-cloud-acceptance).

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

1. For an alternative container deployment, choose persistent MySQL 8.4 and an HTTPS Docker host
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
   and proxy. Deploy the Java artifact separately as described above. If a rollout fails, remove the proxy secrets, redeploy and restore
   the last verified builds. Preserve the database backup before each migration.

## Optional automation

[OIDC and Systems Manager setup](../ops/aws/README.md) is disabled by
default. Continue using the manual rollout until the owner verifies host
access, costs, backups and recovery and explicitly enables deployment.
The Vercel develop preview may run newer UI code than the main backend.

## P17 release boundary

Vercel publishes the shared walkthrough and relay. The private member service
requires a separate Java update with Flyway V16. Back up MySQL and the JAR,
rehearse on an isolated restore, verify the HR queue and masked consent,
and keep AWS deployment disabled pending setup. Never serve a pre-V16 JAR
against cases with hidden recipients. Earlier code will reveal identities.
Stop access and recover a consistent pre-upgrade data and application pair
if a forward fix cannot be made safely. Reconcile later writes separately.
