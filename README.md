# Referral-Network-Application
A common platform for the job seekers to make connections and seek referrals from the professionals not working in a company but still there referral matters

## Referral Network

Get referred by someone who really knows you, and see where you stand.

A candidate chooses a role and asks someone who knows their work for a first-hand vouch.
The candidate previews the disclosure and decides whether to share it. A connected HR
representative can then review the recommendation and update the candidate’s timeline.

## Local Milestone 1 demo

Requires a JDK 21 with javac, Docker Compose v2, and Bash. Use a private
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
./mvnw '-Dtest=*Test,*IT' verify
java -jar target/referral-network-0.1.0-SNAPSHOT.jar
```

Open `http://127.0.0.1:3000/login`. Select HR and post a sample job title.
Restart the jar and check that it remains in the latest ten roles. Sign out and
switch to Professional. The HR page at `/companies/1/roles` should now return 403.
The database probe at `/health` returns UP on success. Stop Java with Ctrl+C and
use `docker compose stop db` to preserve the database. Rerun only the startup
commands with the same environment to resume.

For fast policy tests use `./mvnw test`. The explicit verify command above also
runs the MySQL integration tests. Run `python3 scripts/check_docs.py` for docs.
The full referral, consent and judge workflows are still planned.

## Project records

- Start with the [delivery plan](PLANS.md) and [current checkpoint](docs/progress.md).
- Review the [business rules](docs/business-rules.md) and [decision register](docs/decisions.md).
- See [contributor workflow](CONTRIBUTING.md), [agent instructions](AGENTS.md) and [changes](CHANGELOG.md).
- Follow the [Codex Evidence Pack](docs/competition/evidence-pack.md) and [demo plan](docs/competition/demo-script.md).
