#!/usr/bin/env bash
# Run from repository root on a machine with local clamd ready on port 3310.
set -euo pipefail
jar=${1:?Supply the release JAR path}
test -f "$jar"
export SPRING_DATASOURCE_PASSWORD=$(openssl rand -hex 24)
export MYSQL_ROOT_PASSWORD=$(openssl rand -hex 24)
export SPRING_PROFILES_ACTIVE=members,judge,mailpit
export SPRING_DATASOURCE_URL=jdbc:mysql://127.0.0.1:3315/referral_judge
export SERVER_PORT=3015 SERVER_ADDRESS=127.0.0.1 MAILPIT_SMTP_PORT=1053 MAILPIT_UI_PORT=8053
project=m23-$$
judge_database() { docker compose -p "$project" -f compose.judge.yaml "$@"; }
judge_mail() { docker compose -p "$project-mail" --profile mailpit "$@"; }
sql() { judge_database exec -T db sh -c 'MYSQL_PWD=$MYSQL_PASSWORD mysql -N -u"$MYSQL_USER" referral_judge' <<< "$1"; }
stop_app() { if [[ -n ${pid:-} ]]; then kill "$pid"; wait "$pid" || true; pid=''; fi; }
cleanup() { stop_app; judge_database down; judge_mail down; }
python3 - <<'PY'
import socket
for port in (3015,3315,1053,8053):
    with socket.socket() as sock: sock.setsockopt(socket.SOL_SOCKET,socket.SO_REUSEADDR,1); sock.bind(('127.0.0.1',port))
PY
trap cleanup EXIT
judge_database up -d --wait
start_app() {
    java -jar "$jar" --logging.level.root=WARN &
    pid=$!
    for i in {1..60}; do
        kill -0 "$pid"
        if curl --noproxy '*' -fs http://127.0.0.1:3015/health | grep -qx UP; then return; fi
        sleep 1
    done
    return 1
}
start_app
for i in {1..20}; do if [[ $(sql "SELECT COUNT(*) FROM member_account WHERE username IN ('judge_first','judge_second','judge_candidate','judge_hr')") == 4 ]]; then break; fi; sleep 1; done
python3 scripts/rehearsal/journeys.py
for i in {1..15}; do
    retried=$(sql "SELECT COUNT(*) FROM member_notice WHERE attempts>0 AND email_status='PENDING'")
    if ((retried>0)); then break; fi
    sleep 1
done
((retried>0))
judge_mail up -d --wait mailpit
for i in {1..40}; do
    if [[ $(sql "SELECT COUNT(*) FROM member_notice WHERE email_status='PENDING'") == 0 ]]; then break; fi
    sleep 1
done
test "$(sql "SELECT COUNT(*) FROM member_notice WHERE attempts>0 AND email_status='SENT'")" -gt 0
python3 scripts/rehearsal/mail.py "$(sql "SELECT COUNT(*) FROM member_notice WHERE email_status='SENT'")"
python3 scripts/rehearsal/browser.py
python3 scripts/rehearsal/races.py
"${REHEARSAL_MAVEN:-./mvnw}" -Dtest=ReleaseRaces test

stop_app
sql "INSERT INTO referral_case(candidate,candidate_name,referrer,company_id,title,stage,deadline)
VALUES ('judge_candidate','Synthetic','judge_first',1,'Restart probe','requested',1)"
start_app
for i in {1..20}; do if [[ $(sql "SELECT COUNT(*) FROM member_account WHERE username IN ('judge_first','judge_second','judge_candidate','judge_hr')") == 4 ]]; then break; fi; sleep 1; done
for i in {1..35}; do
    count=$(sql "SELECT COUNT(*) FROM referral_event e JOIN referral_case r ON r.id=e.referral_id
        WHERE r.title='Restart probe' AND r.stage='expired' AND e.operation='expire'")
    if [[ $count == 1 ]]; then break; fi
    sleep 1
done
test "$count" = 1
echo 'Scheduler restart processed the overdue case.'
