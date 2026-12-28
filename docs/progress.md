# Resume here

Milestone 1 is complete for isolated local use. The owner could not access the cloud portal. The [React decision](decisions.md) supersedes the original Thymeleaf choice.
The frontend is under `frontend/` and Spring Boot serves the compiled build. See the [local runbook](../README.md)
and [verification record](competition/codex-usage.md).

## Current scope

- GitHub Actions verifies PRs and pushes to develop and main. The private
  cloud preview requires running services. Private account testing via Vercel requires the protected API host.
- The walkthrough supports an initial request, selectable routes, negative
  decisions, temporary holds, mock invites and chart printing. It cannot send
  a referral or an invitation between accounts.
- React 19, TypeScript, Vite, Tailwind CSS and Lucide icons. Use Node 24 and npm.
- JDK 21, Boot 4.2.1, Maven 3.9.11, MVC, Spring Security, validation,
  JPA, Flyway and MySQL 8.4 worked together locally. Docker runs the database.
- Reports show new profile edits and HR posts by account. V3 has no historical backfill.
  The offline walkthrough opens Reports with synthetic actions. Select Inbox to try the flow.
- Private profiles persist in MySQL. The [inbox simulation](design/dashboard.md) is separate.
- Two synthetic logins, company-scoped job role posting and recent titles, health check.
  The HR landing page points to the seeded company. Both roles can edit their own sample profile. Accounts and sessions are in memory.
- On this cloud machine the default Java installation supplied only a runtime.
  Use a full JDK 21. Maven needs a writable cache and the managed proxy where required.
  The session used a workspace JDK, Maven settings and cache outside Git.

## Next checkpoint

The members profile supports professional signup, login and invitation links.
The sample and member installations must have separate databases. GitHub confirms Vercel integration. Configure the private API and database,
verify Google OAuth with the owner and complete the hosted acceptance checks,
and implement accepted connections and the direct referral loop. No real user
data should enter the test installation.
