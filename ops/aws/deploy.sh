#!/usr/bin/env bash
# Operator-installed, root-owned helper. SSM runs this as the pilot service user.
set -euo pipefail
umask 077
[[ $# == 1 && $1 =~ ^[a-f0-9]{40}$ ]] || exit 2
rev=$1
repo="$HOME/Referral-Network-Application"
config="$HOME/.config/referral-network"
data=/srv/referral-data
jar=target/referral-network-0.1.0-SNAPSHOT.jar
service=referral-network
[[ $(id -un) == ubuntu && -f "$config/deployment-enabled" ]] || exit 3
cd "$repo"
exec 9>"$config/deploy.lock"
flock -n 9 || exit 4
mountpoint -q "$data"
test -s "$jar"
sudo -n systemctl is-active --quiet "$service"
sudo -n systemctl show "$service" -p ExecStart --value | grep -Fq "$repo/$jar"
compose=(sudo -n docker compose -f compose.yaml -f "$config/compose.aws.yaml" --env-file "$config/pilot.env")
db=$("${compose[@]}" ps -q db)
av=$("${compose[@]}" ps -q clamav)
for id in "$db" "$av"; do
  [[ -n $id && $(sudo -n docker inspect -f '{{.State.Health.Status}}' "$id") == healthy ]]
done
[[ $(sudo -n docker inspect -f '{{range .Mounts}}{{if eq .Destination "/var/lib/mysql"}}{{.Source}}{{end}}{{end}}' "$db") == "$data/mysql" ]]
source_url=https://github.com/OmMishra22/Referral-Network-Application.git
prior="$HOME/referral-backups"
mkdir -p "$prior"
release=$(mktemp -d "$prior/$(date -u +%Y%m%dT%H%M%SZ)-$rev-XXXXXX")
build=$(mktemp -d "$HOME/referral-stage.XXXXXXXX")
echo "Release $rev. Inspect private release log on host."
exec >"$release/deploy.log" 2>&1
stopped=no
replaced=no
compatible=no
finish() {
  result=$?
  trap - EXIT
  if [[ $result != 0 && $stopped == yes ]]; then
    sudo -n systemctl stop "$service" || exit 5
    if [[ $replaced == no || $compatible == yes ]]; then
      cp "$release/previous.jar" "$jar.restore" && mv "$jar.restore" "$jar" && sudo -n systemctl start "$service"
    else
      echo "Migration set changed. Leave stopped for operator review. Never import over live data."
    fi
  fi
  if [[ $build == "$HOME"/referral-stage.???????? ]]; then rm -rf -- "$build"; fi
  exit "$result"
}
trap finish EXIT
git clone --depth 1 --branch main --single-branch "$source_url" "$build"
[[ $(git -C "$build" rev-parse HEAD) == "$rev" ]]
(
  cd "$build"
  sudo -n docker run --rm --user "$(id -u):$(id -g)" -e HOME=/tmp \
    -v "$build:/workspace" -w /workspace/frontend node:24-bookworm \
    sh -ec 'npm ci && npm run build'
  ./mvnw -B -ntp -DskipTests package
  test -s "$jar"
  sha256sum "$jar" > "$release/new.sha256"
)
# Only allow automatic binary rollback if migration names AND contents match.
unzip -Z -v "$jar" 'BOOT-INF/classes/db/migration/*.sql' >/dev/null
migration_digest() {
  unzip -Z1 "$1" 'BOOT-INF/classes/db/migration/*.sql' | LC_ALL=C sort |
    while read -r name; do echo "$name"; unzip -p "$1" "$name" | sha256sum || exit 1; done | sha256sum
}
before=$(migration_digest "$jar")
after=$(migration_digest "$build/$jar")
if [[ $before == "$after" ]]; then compatible=yes; fi
[[ $(git ls-remote "$source_url" refs/heads/main | cut -f1) == "$rev" ]]
cp "$jar" "$release/previous.jar"
cp "$build/$jar" "$jar.next"
sudo -n systemctl stop "$service"
stopped=yes
sudo -n docker exec "$db" sh -c 'MYSQL_PWD="$MYSQL_ROOT_PASSWORD" exec mysqldump -uroot --single-transaction --quick --hex-blob --no-tablespaces --databases referral_demo' |
  gzip > "$release/backup.sql.gz"
gzip -t "$release/backup.sql.gz"
sha256sum "$release/backup.sql.gz" > "$release/backup.sha256"
mv "$jar.next" "$jar"
replaced=yes
sudo -n systemctl start "$service"
for try in {1..60}; do
  if [[ $(curl -fsS --max-time 3 http://127.0.0.1:3000/health) == UP &&
        $(curl -sS --max-time 3 -o /dev/null -w '%{http_code}' http://127.0.0.1:3000/api/session) == 403 ]]; then
    sha256sum -c "$release/new.sha256"
    printf '%s\n' "$rev" > "$config/deployed-revision"
    stopped=no
    exit 0
  fi
  sleep 3
done
exit 1
