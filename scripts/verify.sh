#!/usr/bin/env bash
# Run with the demo environment and MySQL already running. See README.md.
set -euo pipefail
cd "$(dirname "$0")/.."
npm --prefix frontend ci
npm --prefix frontend test
npm --prefix frontend run build
./mvnw "$@" '-Dtest=*Test,*IT' clean verify
python3 scripts/check_docs.py
