#!/usr/bin/env bash
# Only use trusted dumps. This script has no connection to a running database.
set -euo pipefail
if [[ $# != 2 || ! -f $1 || ! $2 =~ ^[a-fA-F0-9]{64}$ ]]; then
  echo 'Usage: check-restore.sh trusted.sql.gz expected-sha256' >&2
  exit 2
fi
digest=$(sha256sum < "$1")
[[ ${digest%% *} == "${2,,}" ]] || { echo 'Backup checksum mismatch' >&2; exit 1; }
gzip -t -- "$1"
export MYSQL_ROOT_PASSWORD
MYSQL_ROOT_PASSWORD=$(openssl rand -hex 32)
id=$(docker run -d --rm --network none --tmpfs /var/lib/mysql:rw,size=2g \
  -e MYSQL_ROOT_PASSWORD -e MYSQL_DATABASE=referral_demo mysql:8.4)
trap 'docker stop "$id" >/dev/null' EXIT
unset MYSQL_ROOT_PASSWORD
sql() {
  docker exec -i "$id" sh -c 'MYSQL_PWD="$MYSQL_ROOT_PASSWORD" exec mysql --protocol=socket --binary-mode --batch --skip-column-names referral_demo'
}
for i in {1..90}; do
  if docker exec "$id" sh -c 'test "$(cat /proc/1/comm)" = mysqld' && sql <<< 'SELECT 1' >/dev/null 2>&1; then
    break
  fi
  sleep 1
done
# Keep SQL error text (possibly containing record data) out of shared logs.
gzip -dc -- "$1" | sql 2>/dev/null || { echo 'Restore failed in isolated MySQL' >&2; exit 1; }
[[ $(sql <<< "SELECT COUNT(*) FROM flyway_schema_history WHERE NOT success") == 0 ]] || { echo "Failed migration in restored dump" >&2; exit 1; }
sql <<'SQL'
SELECT 'Latest successful migration',version FROM flyway_schema_history WHERE success ORDER BY installed_rank DESC LIMIT 1;
SELECT 'Members',COUNT(*) FROM member_account;
SELECT 'Cases',COUNT(*) FROM referral_case;
SELECT 'Resume bytes',COALESCE(SUM(OCTET_LENGTH(document)),0) FROM member_resume;
SELECT 'Case PDF bytes',COALESCE(SUM(OCTET_LENGTH(document)),0) FROM referral_resume;
SQL
