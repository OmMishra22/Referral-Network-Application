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
