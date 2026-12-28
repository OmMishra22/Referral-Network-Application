#!/usr/bin/env bash
# One operator-controlled, synthetic demo per Compose project.
set -euo pipefail
cd "$(dirname "$0")/.."
name=${1:?Provide a workspace name}
[[ $name =~ ^[a-z][a-z0-9_]{0,30}$ ]] || exit 2
export COMPOSE_PROJECT_NAME="referral_demo_$name"
export SERVER_PORT=${2:?Provide an application port}
export DEMO_DB_PORT=${3:?Provide a database port}
for port in "$SERVER_PORT" "$DEMO_DB_PORT"; do
  [[ $port =~ ^[1-9][0-9]{3,4}$ ]] && ((port <= 65535)) || exit 2
done
[[ $SERVER_PORT != "$DEMO_DB_PORT" ]] || exit 2
: "${DEMO_HR_PASSWORD:?Set a distinct HR password}" "${DEMO_PROFESSIONAL_PASSWORD:?Set a professional password}"
export SPRING_DATASOURCE_URL="jdbc:mysql://127.0.0.1:$DEMO_DB_PORT/referral_demo"
docker compose up -d --wait db
exec java -Dserver.servlet.session.cookie.name="DEMO_$name" -jar "${4:-target/referral-network-0.1.0-SNAPSHOT.jar}"
