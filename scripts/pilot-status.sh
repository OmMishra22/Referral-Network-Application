#!/usr/bin/env bash
# Read-only checks for the host-JVM pilot. Run from the checkout on EC2.
set -euo pipefail
cd "$(git rev-parse --show-toplevel)"
config="${PILOT_CONFIG_DIR:-$HOME/.config/referral-network}"
data="${PILOT_DATA_MOUNT:-/srv/referral-data}"
jar=target/referral-network-0.1.0-SNAPSHOT.jar
compose=(sudo docker compose -f compose.yaml -f "$config/compose.aws.yaml" --env-file "$config/pilot.env")
check() {
  local label=$1
  shift
  if ! "$@"; then printf 'FAILED %s\n' "$label" >&2; exit 1; fi
  printf 'OK %s\n' "$label"
}
printf 'Checkout %s\n' "$(git rev-parse HEAD)"
check "Tracked files unchanged" git diff --quiet HEAD --
printf 'Artifact on disk '
sha256sum "$jar"
check "Data mount present" mountpoint -q "$data"
for service in db clamav; do
  id=$("${compose[@]}" ps -q "$service")
  check "$service running" test -n "$id"
  check "$service healthy" test "$(sudo docker inspect -f '{{.State.Health.Status}}' "$id")" = healthy
  if [[ $service == db ]]; then
    source_dir=$(sudo docker inspect -f '{{range .Mounts}}{{if eq .Destination "/var/lib/mysql"}}{{.Source}}{{end}}{{end}}' "$id")
    check "MySQL data on expected volume" test "$source_dir" = "$data/mysql"
  fi
done
check "Spring service" systemctl is-active --quiet referral-network
check "Caddy service" systemctl is-active --quiet caddy
origin="http://127.0.0.1:${PILOT_CHECK_PORT:-3000}"
check "Local health" test "$(curl -fsS --max-time 10 "$origin/health")" = UP
check "Direct session denied" test "$(curl -sS -o /dev/null -w '%{http_code}' --max-time 10 "$origin/api/session")" = 403
printf 'Compare the checkout with CI and the artifact with the build record. Verify external TLS separately.\n'
