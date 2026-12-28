# Release plan

The [local demo](../README.md) runs a host JVM with a Compose database. No release exists. Target a ₹0 Docker Compose package with pinned images, environment
configuration, MySQL, Flyway and a health check. Seed resettable synthetic workspaces
and capture mail locally. Keep real credentials and personal data out of images and logs.

Before release, test a clean start, migration, health response, role login, persistence
after restart and the [demo](competition/demo-script.md). Record exact verified commands
in the README. Rehearse rollback on disposable data using the previous image and a
compatible schema or a verified pre-migration backup. Confirm health and access again.

Use public hosting only after checking cost, card requirements, sleep, storage,
secrets and contest-window availability. Keep a downloadable runnable release.
