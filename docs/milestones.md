# Original 25-day schedule

Relative estimates only. The official deadline is unverified. The [M2 and M3 acceptance record](competition/m2-m3.md) tracks the completed local pilot exit tests.

## Milestone 1 — days 1–5
PROJECT FOUNDATION AND RUNNABLE DEPLOYMENT

Planned work:

- Inspect actual repository.
- Establish GitHub workflow.
- Create or update AGENTS.md.
- Create or update PLANS.md.
- Establish documentation.
- Initialize competition evidence.
- Verify supported technology versions.
- Initialize approved application foundation.
- Configure database and migrations.
- Configure authentication.
- Create sample profiles.
- Create sample companies.
- Create basic job role functionality.
- Establish Docker startup.
- Establish application health checks.
- Begin basic CI verification where appropriate.
- Prepare a runnable deployment.
- Investigate viable zero-cost hosting.

Done when:

- A fresh checkout can follow the README.
- The application starts successfully.
- Flyway migrations are applied correctly.
- Health checks pass.
- Sample accounts can authenticate.
- Profile data persists across restart.
- Only authorized HR accounts can create job roles.
- Sample data is isolated appropriately.
- Startup and rollback instructions are verified.
- Initial Evidence Pack entries exist.

## Milestone 2 — days 6–12
COMPLETE DIRECT REFERRAL LOOP

Planned work:

- Open role selection.
- Candidate invitation.
- Referrer acceptance.
- Accepted connections.
- First-hand vouch.
- Candidate disclosure preview.
- Consent.
- Direct submission to HR.
- Initial HR queue.
- Withdrawal.
- Relevant security and transition tests.

Done when:

- A sample candidate selects a role.
- A sample referrer receives and accepts an invitation.
- The referrer writes a first-hand vouch.
- The candidate sees exactly what will be shared.
- HR sees no personal data before consent.
- The candidate consents.
- An eligible direct referral reaches HR.
- HR can review it.
- Unauthorized access attempts fail.
- Invitation replay fails.
- Self-referral fails.
- Unverified HR restrictions work.
- Unaccepted connections cannot submit.
- Withdrawal revokes access.
- Withdrawal releases the reservation.
- Relevant test and demonstration evidence is recorded.

## Milestone 3 — days 13–18
COMPLETE TIER 1

Planned work:

- Two-hop referrals.
- Intermediary preview.
- Intermediary acceptance.
- HR priority.
- Complete HR queue.
- State machine.
- Application timeline.
- Duplicate prevention.
- Referral limits.
- Reciprocal restrictions.
- Expiry.
- Reminders.
- Notifications.
- Sample mailbox.
- Demo mode.
- Judge role switching.
- Animated trust chain.

Done when:

- Both direct and two-hop referrals work end to end.
- Every required connection is verified.
- A second intermediary cannot be added.
- Stale consent cannot authorize modified information.
- Expiry boundaries are tested.
- Decline recovery works.
- Role closure is handled.
- Reciprocal referrals are prevented.
- Sixth-candidate and sixth-open-case attempts are denied.
- Concurrent duplicate attempts result in one valid submission.
- HR priority is isolated from unauthorized users.
- Timeline visibility is correct.
- Notification retries are verified.
- Sample email delivery is verified.
- No real external emails are sent in demo mode.
- Judges can switch between all sample roles.
- The complete four-minute demo works.

## Milestone 4 — days 19–22
HARDENING AND FEATURE FREEZE

Planned work:

- Mobile interface polish.
- Accessibility.
- Light and dark themes.
- Animation refinement.
- Performance testing.
- Security review.
- Edge-case testing.
- Documentation updates.
- Evidence Pack review.

Done when:

- A first-time tester completes the core loop without help.
- The application works at 360 px width.
- Keyboard navigation is tested.
- Reduced motion is supported.
- Colour contrast is checked.
- Performance targets are measured.
- Known performance gaps are documented.
- Major security concerns are addressed.
- Feature development freezes at the end of day 22.

## Milestone 5 — days 23–25
RELEASE AND SUBMISSION

Planned work:

- Clean-environment release rehearsal.
- Verify application startup.
- Verify README instructions.
- Verify sample data reset.
- Verify rollback.
- Verify public repository access when authorized.
- Verify commit history.
- Verify root AGENTS.md.
- Verify Evidence Pack.
- Verify model usage documentation.
- Verify submission links.
- Prepare demo video.
- Prepare backup demonstration.
- Final release verification.

Done when:

- A judge can access the intended public repository.
- A judge can run the application or use a verified live URL.
- The sample referral loop works.
- The release has accurate setup instructions.
- The Evidence Pack is complete and truthful.
- The demonstration can be completed within the planned time.
- Submission artifacts correspond to the actual submitted revision.

If the schedule slips:

Drop optional Tier 2 and Tier 3 features first.

Never drop consent, access control, core workflow reliability or the
sample demonstration.
