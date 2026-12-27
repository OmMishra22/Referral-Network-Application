# Interaction design targets

Design philosophy:

- Mobile first.
- Calm and professional.
- Modern and polished.
- Suitable for a real hiring product.
- Accessible.
- Consistent.
- Clear without requiring instructions.
- Light and dark themes.
- One primary accent colour.
- Reusable design tokens.
- Reusable UI components.

Accessibility target:

WCAG AA.

Test at a minimum width of 360 pixels.

Support:

- Keyboard navigation.
- Visible focus indicators.
- Appropriate contrast.
- Screen-reader-friendly labels.
- Accessible error messages.
- Reduced motion.
- Responsive layouts.
- Clear form validation.
- Meaningful empty states.
- Accessible status announcements.

Every important screen should account for:

- Loading.
- Empty.
- Error.
- Success.
- Permission restrictions.
- Expired or unavailable data where relevant.

The home screen should be a:

"Needs your action" inbox.

Examples of actions:

- You have a referral invitation.
- A candidate needs your vouch.
- Your consent is required.
- An intermediary request is pending.
- An application needs HR review.
- A deadline is approaching.
- Your application status changed.

A new user should be able to complete their first task without a
tutorial or external instructions.

## Signature visual — animated trust chain

The application's signature design element is an animated trust
chain.

Example direct route:

Candidate ─── Referrer ─── HR

Example two-hop route:

Candidate ─── First Referrer ─── Second Referrer ─── HR

The chain draws itself link by link as the relevant people accept.

Use visual differentiation between:

- Accepted.
- Pending.
- Declined.
- Expired.
- Withdrawn.

Integrate relevant consent and submission milestones without leaking
private information.

The trust chain should be meaningful, visually memorable and suitable
for the competition demonstration.

Use semantic text or an ordered list as an accessible alternative.

Respect prefers-reduced-motion.

Other micro-interactions should generally last 150–300 milliseconds.

Examples:

- Card entry.
- Button feedback.
- Status changes.
- Successful submission.
- Confirmation feedback.

Avoid decorative animation that slows the user down.

## Recovery and next actions

Every interrupted journey should have a useful next action.

Invitation ignored:

- Allow an appropriate reminder.
- Expire the unaccepted invitation after seven days.
- Allow the candidate to invite another person.

Invitation accepted but vouch incomplete:

- Allow one candidate-triggered reminder.
- Expire after ten days of inactivity.

Email not delivered:

- Provide a copyable secure invitation link.

Referrer declines:

- Inform the candidate neutrally.
- Suggest another eligible referrer.

Intermediary declines:

- Inform the candidate neutrally.
- Suggest another eligible route.

HR is not registered:

- Hold the application safely.
- Offer an HR invitation link.
- Do not disclose personal candidate data prematurely.

Company verification pending:

- Show a safe summary.
- Explain the required next action.

Role closes:

- Prevent inappropriate new applications.
- Handle pending cases consistently.
- Notify relevant participants.

Consent expires:

- Explain the expiry.
- Provide the appropriate resubmission or renewed-consent path.

Consent withdrawn:

- Revoke access immediately.
- Release the reservation.
- Explain what happens next.

Duplicate detected:

- Display "Already in process".
- Do not reveal another application's information.

No connections:

- Provide a clear invitation or connection action.

Empty HR queue:

- Explain how eligible referrals reach the queue without disclosing
  pending candidate information.

No pending actions:

- Offer appropriate navigation to roles, connections or existing
  timelines.

## Judge experience

The owner explicitly confirmed:

For the competition demonstration, all data must be sample data.

Judges must be able to try every role without real email.

Required sample experiences:

- Candidate.
- First referrer.
- Second referrer or intermediary.
- HR.

Include sample companies, roles, applications, connections and
recommendations.

Recommended approach:

- Persistent "Sample data" or "Demo mode" banner.
- Clearly displayed active persona.
- Role switcher.
- Fresh-start demonstration.
- Prepared sample checkpoints.
- Resettable demonstration data.
- Isolated judge workspaces where feasible.
- Sample email inbox.
- No external delivery of real emails.
- No real personal information.
- No real applicant uploads in the sample environment.

Include both:

- Verified sample companies.
- Pending or unverified sample companies.

Use synthetic scenarios to demonstrate:

- Successful direct referral.
- Successful two-hop referral.
- Consent.
- HR review.
- Shortlisting.
- Duplicate prevention.
- Withdrawal.
- Expiry.
- Permission restrictions.
- Unverified HR restrictions.

Role switching must not bypass application authorization.

A judge switching personas should receive the ordinary permissions of
the selected sample account.

Demo capabilities must never provide arbitrary access to real user
accounts.

Production and demo behavior must be appropriately separated.

Never claim synthetic users are real customers.

## Screen inventory

The planned screens include:

1. Welcome or sign-in.
2. Registration.
3. Profile creation and editing.
4. Demo persona selection.
5. Needs-your-action inbox.
6. Job role browsing.
7. Job role details.
8. Candidate referral request.
9. Connection management.
10. Invitation management.
11. Invitation acceptance.
12. First-hand vouch form.
13. Referral route selection.
14. Candidate disclosure preview.
15. Consent confirmation.
16. Intermediary review and acceptance.
17. Referral detail.
18. Animated trust chain.
19. Application timeline.
20. HR queue.
21. HR case review.
22. HR private referrer priority management.
23. Company and HR onboarding.
24. Terms acceptance.
25. Notifications.
26. Sample mailbox.
27. Withdrawal confirmation.
28. Expired or declined application recovery.
29. Duplicate application feedback.

These are conceptual screens and can be combined where appropriate.

Avoid unnecessary screen proliferation.
