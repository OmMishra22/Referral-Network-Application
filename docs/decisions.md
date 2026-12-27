# Decision register

## Accepted by the owner

| ID | Decision | Consequence |
|---|---|---|
| D01 | Every adjacent connection must be accepted. At most one intermediary. | Recheck the complete route at delivery. |
| D02 | Consent binds recipients and contents. | Edits invalidate consent. Show only minimal intermediary preview before acceptance. |
| D03 | First complete, consented HR delivery owns candidate × company for six calendar months. | Serialize across roles. Return only “Already in process” on conflict. |
| D04 | Withdrawal overrides the earlier retention proposal. | Revoke access and release only that case’s reservation atomically. |
| D05 | Five candidates per role per referrer and five open cases per referrer. | Enforce both limits under contention. |
| D06 | HR privately ranks each referrer 1–5. | Only the assigning HR can see their rating. |
| D07 | Unaccepted invite 7 days, unfinished accepted vouch 10 inactive days with one applicant reminder, consent 5 days, intermediary 3 days. | Keep separate clocks. |
| D08 | ₹0 budget and synthetic judge access across all roles. | Sample mailbox, sample verification and runnable release fallback. |
| D09 | Genuine branches, checkpoints, documentation and incremental CI/CD. | Keep release history reviewable. |

See [full policy](business-rules.md) and [prior interventions](competition/human-interventions.md).

## Pending before foundation dependencies

React and TypeScript offer richer client state but add a separate build and session integration. Prefer MVC and Thymeleaf with CSS tokens and small JS interactions for one deployment and server-rendered forms. Keep modular boundaries in Java packages. Defer Modulith until a specific verification need arises. This recommendation awaits approval.

## Remaining decisions by implementation need

Resolve each when its first use case requires it. Record the owner’s choice, rationale, affected rules and tests here.

1. Exact technology stack and supported versions.

2. Competition eligibility for an original product.

3. Official competition deadline and current remaining time.

4. Exact definition of meaningful activity for the ten-day unfinished
   vouch deadline.

5. Whether referral quota slots recycle after rejection, withdrawal,
   expiry or closure.

6. When an open-case quota begins to count.

7. Whether intermediary participation consumes an open-case quota.

8. Default HR priority.

9. Priority tie-breaking order.

10. Details visible to an intermediary following acceptance.

11. Reconsent behavior when a submitted application is edited.

12. Reservation treatment during an edited application awaiting
    renewed consent.

13. Reservation treatment after rejection, expiry, closure and
    successful hiring.

14. Behavior when the six-month reservation ends but an older
    application remains active.

15. What happens when a previously accepted connection is revoked
    during an active case.

16. What happens when company verification or terms acceptance is
    withdrawn.

17. Whether a closed role cancels all active applications or only
    stops new applications.

18. Real company verification strategy.

19. Who can confirm a successful hire and whether that outcome can be
    disputed.

20. Data retention and deletion requirements before real production
    use.

21. Real email integration after the sample demonstration.

22. Whether an eligible zero-cost public hosting platform is available.

Resolve decisions when needed.
