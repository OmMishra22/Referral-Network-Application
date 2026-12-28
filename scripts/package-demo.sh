#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/.."
jar=target/referral-network-0.1.0-SNAPSHOT.jar
test -s "$jar"
tar -czf target/referral-demo.tar.gz "$jar" compose.yaml scripts/workspace.sh README.md docs/deployment.md
