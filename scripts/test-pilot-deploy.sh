#!/usr/bin/env bash
# Run a copy of the release helper with simulated host tools and no network.
set -euo pipefail
sandbox=$(mktemp -d)
trap 'rm -rf -- "$sandbox"' EXIT
export HOME="$sandbox/home" rev_fixture=1234567890123456789012345678901234567890
export repo_fixture="$HOME/Referral-Network-Application"
export jar_fixture=target/referral-network-0.1.0-SNAPSHOT.jar
mkdir -p "$repo_fixture/target" "$HOME/.config/referral-network" "$sandbox/bin"
touch "$HOME/.config/referral-network/deployment-enabled"
python3 - <<'PY'
import os, zipfile
for name in ["previous","new","migrated"]:
    with zipfile.ZipFile(os.environ["HOME"]+"/"+name+".jar","w") as z:
        z.writestr("BOOT-INF/classes/db/migration/V1__one.sql","SELECT 1;")
        if name=="migrated":
            z.writestr("BOOT-INF/classes/db/migration/V2__two.sql","SELECT 2;")
        z.writestr("build.txt",name)
PY
cat > "$sandbox/bin/mock" <<'MOCK'
#!/bin/bash
set -eu
case "${0##*/} $*" in
  "id -un") echo ubuntu ;;
  "id -u"|"id -g") echo 1000 ;;
  "mountpoint "*) true ;;
  "sudo -n systemctl show "*) echo "$repo_fixture/$jar_fixture" ;;
  "sudo -n systemctl "*) echo "$*" >>"$HOME/services" ;;
  "sudo -n docker compose "*) echo fixture ;;
  "sudo -n docker inspect "*"Mounts"*) echo /srv/referral-data/mysql ;;
  "sudo -n docker inspect "*) echo healthy ;;
  "sudo -n docker run "*) true ;;
  "sudo -n docker exec "*) [[ $mode != backup_failure ]] && echo 'SELECT 1;' ;;
  "git clone "*) cp "$HOME/build" "${!#}/mvnw" ;;
  "git -C "*) echo "$rev_fixture" ;;
  "git ls-remote "*) echo "$rev_fixture" ;;
  "curl "*/health) [[ $mode == healthy ]] && echo UP ;;
  "curl "*/session) echo 403 ;;
  "sleep "*) true ;;
  *) echo "Unexpected test command" >&2; exit 17 ;;
esac
MOCK
cat > "$HOME/build" <<'BUILD'
#!/bin/bash
set -eu
mkdir -p target
cp "$HOME/$artifact.jar" "$jar_fixture"
BUILD
chmod +x "$HOME/build" "$sandbox/bin/mock"
for cmd in id mountpoint sudo git curl sleep; do ln -s mock "$sandbox/bin/$cmd"; done
export PATH="$sandbox/bin:$PATH"
for mode in healthy backup_failure unhealthy migrated; do
  export mode artifact=new
  if [[ $mode == migrated ]]; then artifact=migrated; fi
  cp "$HOME/previous.jar" "$repo_fixture/$jar_fixture"
  status=0
  bash ops/aws/deploy.sh "$rev_fixture" || status=$?
  case $mode in
    healthy) test "$status" = 0; cmp "$HOME/new.jar" "$repo_fixture/$jar_fixture" ;;
    migrated) test "$status" != 0; tail -1 "$HOME/services" | grep -q 'stop referral-network' ;;
    *) test "$status" != 0; cmp "$HOME/previous.jar" "$repo_fixture/$jar_fixture"
       tail -1 "$HOME/services" | grep -q 'start referral-network' ;;
  esac
  echo "Simulated pilot $mode passed"
done
