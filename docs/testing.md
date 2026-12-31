# Verification plan

Run `python3 scripts/check_docs.py` from the root with Python 3. Follow the
[README](../README.md) for policy and MySQL tests. The scenarios below remain planned. Write failing tests before implementation.

Run `npm --prefix frontend test` for the synthetic scenario transitions. The Java
suite covers anonymous denial, forged owner inputs, CSRF, validation and database
isolation between the two sample logins. See [dashboard checks](design/dashboard.md).

For the browser walkthrough, request the Frontend engineer role from Ben.
Accept and choose Noor. Verify the limited preview and suggest Maya. Approve as
the candidate and accept the handoff. HR can now hold, resume and reject. Reset
and try the direct path through shortlisting. Repeat at 360 px. Verify the
printed report shows the filter and charts. Unit tests exercise hold expiry at
the exact boundary, alongside ordinary expiry and withdrawal during a hold.

For reports, run `TZ=America/New_York npm --prefix frontend test` to exercise
clock changes. Open the portable demo and verify that a completed action adds
one task to the acting perspective. Select a task type and a bar, then sum the
CSV counts and compare them with the ring. Repeat at 360 px. On an isolated
MySQL database, edit one account's profile and post a role as HR. Restart the
jar and verify that each account sees only its own actions.

| Scenario | Expected observation |
|---|---|
| Unverified HR, missing terms, missing edge, stale consent or closed role | No delivery or candidate disclosure |
| Candidate edits vouch recipients | Old grant fails even with prior session and URL |
| Intermediary declines or expires | No HR submission, actionable recovery |
| Other HR, candidate or referrer inspects HTML, API, events and mailbox | No private rating or inferred position |
| Concurrent cross-role delivery to one company | One winner, loser sees only “Already in process” |
| Withdraw then retry with another case | Old links denied, stale retry cannot release new ownership |
| Race for fifth slot, reciprocal submission or repeated redemption | No over-allocation, invalid reciprocal pair or duplicate side effects |
| Clock just before, at and after each deadline | Request-time enforcement agrees with scheduler, reminder used at most once |
| Switch judge persona and reset workspace | Ordinary permissions, synthetic data only, no cross-workspace reads |

Run [database races](database/README.md) on MySQL with independent transactions.
Exercise both routes at 360 px, keyboard only, reduced motion and both themes.
Measure API p95 below 300 ms with 10,000 seeded users, mobile Lighthouse at least 90
and initial JS below 200 KB gzip. Record dataset, environment, samples and actual results.

## Hosted pilot acceptance

1. Confirm the deployment commit and successful GitHub checks. Open the actual
   preview in a fresh browser session. Verify that unauthorized visitors cannot
   reach signup, profile reads or report endpoints.
2. As the tester, deep-link to /login and /login#signup. Refresh both. Verify
   the session returns JSON, a private non-cached response and a secure,
   HTTP-only cookie. A successful HTML response alone is insufficient.
3. Register two test professionals in separate browser profiles. Change one
   profile and confirm that the other profile and its reports stay unchanged.
   Verify both receive 403 on the HR role list. Repeat after a redeploy.
4. Confirm sign-out and rejection of missing CSRF tokens. Verify that the
   separately labeled fictional walkthrough cannot mutate either account.
5. Record the tested commit, environment, checks and outstanding dependencies.
   Keep passwords, verification codes and cookie values out of evidence.

## Private cloud acceptance

The owner verified application restart persistence, login and off-host backup
creation. The following checks are pending on AWS.

- [ ] Match EC2 revision, built JAR digest, CI and Vercel source. Check Preview
  secrets are restricted to trusted develop and absent from Production.
- [ ] Verify the downloaded dump and restore to disposable MySQL. Schedule
  database restart and host reboot separately. Recheck EBS mount ordering,
  Docker, Java, Caddy, TLS, login and persistence. Check credits and alerts.
- [ ] With four synthetic accounts, verify direct and two-hop referral,
  consent refusal, expiry, withdrawal, revoked PDF access, scanner freshness,
  priority isolation, CSRF, logout and recovery. Check mobile at 360 px.
- [ ] Confirm source throttling through the actual proxy, separate admin
  privileges, backup access and judge isolation before any broader access.

## Local HTTP comparison

For an isolated run with JDK 21, Python 3.11+, Bash, curl, OpenSSL and local
Docker Compose, build the application including its React bundle. From the
repository root run the following with ports 3015 and 3315 free.

```bash
bash scripts/load/compare.sh target/referral-network-0.1.0-SNAPSHOT.jar
```

To compare compatible releases, supply the earlier JAR path first and the
current JAR second. Use a clean shell without private pilot variables. This
is a local test only. The harness creates a temporary judge database, seeds
synthetic profiles and decisions once, starts each JAR in sequence and
stops the temporary project on exit. The database is disposable. The HTTP
client uses loopback only and disables proxies. Four sessions use the same
fictional HR account. Measure connected and discovery pages separately.
Report warm p50 and p95 across 40 requests each after one warmup per client.
This excludes login, cold refreshes, internet latency and mixed writes.
The small sample is for comparing changes, not setting production limits.
