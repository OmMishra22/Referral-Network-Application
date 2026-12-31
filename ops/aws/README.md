# Optional EC2 release automation

**Frozen by owner instruction D34.** Do not perform the activation steps
below. A hard-coded false condition prevents any automatic deployment, including
if repository variables change. This document is a design reference only.

Disabled by default. Nothing in this checkout provisions AWS access. No keys
or passwords go into Actions. Start with the [existing pilot](../../docs/deployment.md).
The workflow updates the Java artifact only. System packages, the EC2 checkout,
Compose definitions, environment files, DNS, database storage, the root-owned
helper and Vercel settings stay under operator control.

## Before enabling

1. Confirm the current JAR digest, deployment revision, database mount and a
   successful [off-host restore drill](../../docs/deployment.md#updates-and-recovery).
   Schedule a maintenance window. Check available credits, disk space for a
   build and multiple dumps, and available RAM. Check AWS pricing first.
2. On the one intended Ubuntu instance, verify SSM Agent **3.3.2746.0 or
   newer** for environment variable parameter interpolation. Confirm the
   instance appears online in Systems Manager. Use an instance profile with
   managed-node permissions such as AmazonSSMManagedInstanceCore and outbound
   HTTPS access to the required AWS endpoints. No inbound SSH from GitHub.
3. Review [deploy.sh](deploy.sh) before installing. It expects the existing
   ubuntu account, a public read-only GitHub clone, the original repository
   path and JAR name from the AWS handoff, JDK 21, unzip, Docker Compose,
   curl, flock, Git and the existing systemd unit. It runs as ubuntu using
   that account's existing noninteractive sudo for Docker and systemctl.
   Docker control is privileged. Do not grant the Actions role shell access.
   Stop if the host differs. Review the service path and permissions locally.
   From an operator-reviewed checkout run
   `sudo install -o root -g root -m 0755 ops/aws/deploy.sh /usr/local/sbin/referral-deploy`.
   This install is manual. Future repository edits do not replace that file.
4. Create a Systems Manager **Command** document named ReferralPilotDeploy
   from [command.json](command.json), version 1. It accepts one lowercase
   commit SHA. A newer document version needs a reviewed workflow change.
5. Configure GitHub's OIDC provider in IAM, audience `sts.amazonaws.com`.
   Use a dedicated role. Replace ACCOUNT, REGION and INSTANCE in both
   templates before applying. Restrict the trust policy to the exact subject.

```json
{
  "Version":"2012-10-17",
  "Statement":[{
    "Effect":"Allow",
    "Principal":{"Federated":"arn:aws:iam::ACCOUNT:oidc-provider/token.actions.githubusercontent.com"},
    "Action":"sts:AssumeRoleWithWebIdentity",
    "Condition":{"StringEquals":{
      "token.actions.githubusercontent.com:aud":"sts.amazonaws.com",
      "token.actions.githubusercontent.com:sub":"repo:OmMishra22/Referral-Network-Application:environment:aws-pilot"
    }}
  }]
}
```

Role permissions

```json
{
  "Version":"2012-10-17",
  "Statement":[
    {"Effect":"Allow","Action":"ssm:SendCommand","Resource":[
      "arn:aws:ssm:REGION:ACCOUNT:document/ReferralPilotDeploy",
      "arn:aws:ec2:REGION:ACCOUNT:instance/INSTANCE"
    ]},
    {"Effect":"Allow","Action":"ssm:GetCommandInvocation","Resource":"*"}
  ]
}
```

Keep command output private. GetCommandInvocation can read command results
across the account. Never include credentials in any SSM command or output.

6. Create GitHub environment `aws-pilot`. Restrict deployments to protected
   main. Protect the workflow and the app build with review. Enable environment
   approval for the first rollout where available. Add environment variables
   AWS_PILOT_REGION, AWS_PILOT_ROLE (role ARN), AWS_PILOT_INSTANCE (instance ID).
   Confirm the AWS OIDC subject matches the configured environment.
7. Only when ready, as ubuntu create the empty marker
   `touch ~/.config/referral-network/deployment-enabled`. Last, set the
   **repository** variable AWS_PILOT_DEPLOY to `enabled`. It must exist at
   repository scope for the job condition. Leave it unset during setup.

## Release and recovery

A successful **push** verification on main triggers the gated workflow.
The job checks the current main revision, requests a temporary identity and
submits only that SHA. The helper checks out a fresh main clone, verifies
the SHA again, builds before stopping the service, then saves the old JAR
and a compressed MySQL dump under ~/referral-backups. It checks the archive,
replaces the JAR, starts Java and verifies local health UP and direct session
403. The deployed revision is recorded in ~/.config/referral-network/deployed-revision.
The host builds separately from CI. Compare with its own new.sha256.
Monitor storage and keep a verified off-host backup. No automatic deletion
of retained backups. Verify Caddy, HTTPS, private Vercel sign-in and the
database separately after each release.

On backup failure the helper restarts the previous build. If health fails,
it attempts binary rollback only when the SQL migration sets match. Otherwise
it stops the service for operator review. Never load a dump over live data.
Confirm service status and inspect the private deploy.log before retrying.
To disable future releases, unset the repository flag and remove the host
marker. An already sent command can still run. Check Systems Manager first.

Local verification uses `bash scripts/test-pilot-deploy.sh` with simulated
host commands. It does not establish AWS connectivity, IAM correctness,
billing eligibility, external health or recovery of your actual AWS backup.
