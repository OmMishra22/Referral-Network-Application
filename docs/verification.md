# Verification and referral credibility

A candidate deciding whether to release a résumé needs to know who will
receive it, which organization is involved and what has actually been checked.
A hiring team evaluating a referrer also needs evidence of past outcomes.
These questions require different evidence.

## Labels only in this release

The owner chose explanations over a new verification system. Open **Profile →
Verification details** for status and **What would real verification require?**
for the proposed process. The public HR walkthrough illustrates four fictional
receipts. Its example dates are predefined. The ordinary member app never
applies the sample labels to real people. No verification fields, production
access rules, identity providers or score bonuses are introduced here.

## What the member application can establish today

| Check | Current evidence | Limit |
|---|---|---|
| Company | Fictional company records | No registry lookup, legal review or domain proof |
| HR access | A platform reviewer can grant company-scoped pilot membership. Some sample memberships are seeded. | The platform reviewer is not an employer administrator. No independent proof of hiring authority. |
| Email | A separate test code for an example.test mailbox | The test code can be displayed locally. No proof of work email, career email, employment or identity. |
| Candidate | Can request a referral without a government ID | No voluntary identity verification provider is connected |
| Referrer | Accepted connection, first-hand vouch and consent rules | No production work-email requirement yet |
| Credibility | Smoothed hiring outcomes and on-time answers, visible only to HR for eligible professionals | No work-email or employer points. A confirmed email alone cannot indicate referral quality. |

## Comparison supplied by the owner

The linked articles were unavailable from this workspace on 31 December
2026 (HTTP 403 from the network proxy). The following describes owner-supplied
research. Check official, current product documentation before publishing
comparative claims. None of these product choices establishes a legal duty.

- The [India identity report](https://business-standard.com/amp/technology/apps/linkedin-introduces-voluntary-id-verification-feature-for-indian-users-123060700284_1.html)
  describes voluntary verification via DigiLocker. The [workplace report](https://www.helpnetsecurity.com/2025/09/04/linkedin-expands-company-verification-workplace-checks/)
  concerns certain titles. Do not infer universal checks on all members,
  recruiters, countries or legacy profiles. The reported eligibility of
  Premium Company Pages has no primary source in the supplied material.
- The [employment claims report](https://techcrunch.com/2026/09/23/linkedin-adds-new-tools-to-fight-fake-profiles-and-bogus-work-histories/)
  suggests an employer correction mechanism. A dispute should suspend the
  contested affiliation, preserve a limited review trail and allow appeal.
  Removing an employment claim need not erase a candidate account.
- The [Naukri employer KYC page](https://recruiterzone.naukri.com/enhance-trust-with-jobseeker-community-become-kyc-compliant)
  is described as covering paid client activation. The supplied description
  specifies company PAN **plus** GST documentation or incorporation evidence.
  It separately describes Aadhaar OTP, address and selfie checks for individual
  clients. It does not establish recruiter-by-recruiter verification or the
  absence of other checks for candidates. The owner's proposed PAN **or**
  GST plus domain proof is a separate policy proposal.

## Recommended launch design

1. **Company.** Review the legal entity against an authoritative source or
   authorized provider and match the legal or trading name. Independently
   challenge control of its domain with a random, expiring DNS TXT value.
   Publishing a domain record does not prove legal ownership or authority.
   Review the first company administrator through an independent channel.
   Reuse the decision across the company. Recheck after material changes
   or disputes. Do not ask each recruiter for the company documents.
2. **HR.** Require a recent single-use mailbox challenge at the exact approved
   domain, then approval by a different authorized administrator of that
   same company. Neither a Gmail login nor a job title qualifies. Record
   granting, suspension, expiry and revocation. On loss of authority invalidate
   HR sessions, access to cases, downloads and ability to accept deliveries.
   Keep the user's other permitted account functions.
3. **Professionals.** No mandatory candidate ID. If a future voluntary ID
   check is offered, disclose purpose, provider, retention, deletion and
   alternatives. Do not penalize refusal. Require current work mailbox proof
   when acting as either referrer, before receiving private material. A
   person who loses that proof should still be able to apply as a candidate.
   Provide a safe return-to-candidate path for stalled handoffs.
4. **Show receipts.** An example is “Work mailbox confirmed · Dec 2026 ·
   Maple Studio domain” alongside “Employer affiliation pending”. Include
   scope, check date, expiry or revocation and a correction option. Avoid
   raw addresses, document IDs and reviewer details. In private handoffs
   use only permitted company and role context. Never reveal a hidden
   person's identity through a verification receipt.
5. **Scoring.** Preserve the current outcome and reliability score. Before
   enabling the two proposed 10-point bonuses, define work mailbox proof
   and employer-confirmed affiliation separately. Do not double-count a
   single email or count HR privileges as referrer performance. Recompute
   on expiry or revocation. Mandatory referrer email makes its bonus constant
   among eligible people, so evaluate whether it improves ranking at all.

Collect only the minimum check result, method, scope, time, expiry and opaque
provider reference where necessary. Never place PAN, GST documents, Aadhaar,
selfies, real OTPs or employer data in practice accounts, logs, Git or the
competition submission. Select providers, retention, legal basis, recovery
and escalation policies before real onboarding. No live integration is
authorized by this design.
