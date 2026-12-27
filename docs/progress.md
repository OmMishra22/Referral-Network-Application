# Resume here

**Milestone 1 · planning recovered, implementation pending.** The previous workspace’s
untracked plan was unavailable. The clean checkout on work matched the sole remote
branch main at bd408a1, with only README.md. Its original text remains intact.
The recovery branch is docs/project-foundation. See [workflow](../CONTRIBUTING.md).

## Environment observations

- OpenJDK 21.0.13 and Docker Engine 29.9.2 responded. Maven and Gradle were absent from PATH.
- [Maven Central](https://repo.maven.apache.org/maven2/org/springframework/boot/spring-boot-dependencies/4.2.1/spring-boot-dependencies-4.2.1.pom)
  lists Spring Boot 4.2.1 with Flyway 12.11.0, MySQL connector 26.10.0,
  Spring Security 7.2.1 and Thymeleaf 3.1.7.RELEASE in dependency management.
  Spring’s system requirements page returned HTTP 403. Artifact availability alone
  does not establish compatibility. No versions are pinned or installed by this work.

## Next checkpoint

Confirm the foundation choice in [decisions](decisions.md). Verify JDK 21 versus 25,
build tool, Boot, MySQL LTS, driver, migrations and image compatibility together.
Proposed dependencies include Maven Wrapper, MVC, Thymeleaf, session security with CSRF,
validation, JPA, Flyway with MySQL support, Connector/J and Spring test/security support.
Start with denied role creation and authorized sample HR tests. Follow the
[Milestone 1 exit criteria](milestones.md). No application, migration, CI run or deployment yet.
