# Resume here

Milestone 1 is open. The first functional checkpoint is on feature/project-foundation.
The owner approved [Option A](decisions.md). See the [local runbook](../README.md)
and [verification record](competition/codex-usage.md).

## Current scope

- JDK 21, Boot 4.2.1, Maven 3.9.11, Thymeleaf, MVC, Spring Security, validation,
  JPA, Flyway and MySQL 8.4 worked together locally. Docker runs the database.
- Two synthetic logins, company-scoped job role posting and recent titles, health check.
  The HR landing page points to the seeded company. The professional page explains
  the restriction. Accounts and sessions are in memory.
- On this cloud machine the default Java installation supplied only a runtime.
  Use a full JDK 21. Maven needs a writable cache and the managed proxy where required.
  The session used a workspace JDK, Maven settings and cache outside Git.

## Next checkpoint

Implement persistent sample profiles and isolated demo workspaces before sharing a
judge environment. Cover access denial and restart persistence first. Complete the
[Milestone 1 exit tests](milestones.md), CI, release packaging and rollback rehearsal.
Real users, real employer verification, referrals and consent are outside this slice.
