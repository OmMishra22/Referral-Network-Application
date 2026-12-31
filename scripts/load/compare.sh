#!/usr/bin/env bash
# Run at the repository root with one or more local Spring Boot JARs.
set -euo pipefail
test "$#" -gt 0 || { echo "Supply a local release JAR" >&2; exit 2; }
for jar in "$@"; do test -f "$jar"; done
export SPRING_DATASOURCE_PASSWORD=$(openssl rand -hex 24)
export MYSQL_ROOT_PASSWORD=$(openssl rand -hex 24)
export JUDGE_PASSWORD=$(openssl rand -hex 24)
export SPRING_PROFILES_ACTIVE=members,judge
export SPRING_DATASOURCE_URL=jdbc:mysql://127.0.0.1:3315/referral_judge
export SERVER_PORT=3015 SERVER_ADDRESS=127.0.0.1
project="referral-load-$$"
judge_database() { docker compose -p "$project" -f compose.judge.yaml "$@"; }
stop_java() {
    if [[ -n "${pid:-}" ]]; then
        kill "$pid" 2>/dev/null || true
        wait "$pid" || true
        pid=''
    fi
}
finish_judge() { stop_java; judge_database down; }
python3 - <<'PY'
import socket
for port in (3015,3315):
    with socket.socket() as sock:
        sock.bind(('127.0.0.1',port))
PY
trap finish_judge EXIT
judge_database up -d --wait
seeded=false
for jar in "$@"; do
    echo "Testing $jar"
    java -jar "$jar" --logging.level.root=WARN &
    pid=$!
    ready=false
    for i in {1..60}; do
        kill -0 "$pid"
        if curl --noproxy '*' -fs http://127.0.0.1:3015/health | grep -qx UP; then ready=true; break; fi
        sleep 1
    done
    if ! "$ready"; then echo "Local judge did not start" >&2; exit 1; fi
    if ! "$seeded"; then
        judge_database exec -T db sh -c 'MYSQL_PWD="$MYSQL_PASSWORD" mysql -u"$MYSQL_USER" referral_judge' < scripts/load/fixture.sql
        seeded=true
    fi
    python3 scripts/load/search.py
    stop_java
done
