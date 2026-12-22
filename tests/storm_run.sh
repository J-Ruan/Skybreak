#!/bin/bash
# Usage: bash tests/storm_run.sh name scope reason cmd ...
set -eu
R=docs/reports/afterstorm; key=$1; scope=$2; why=$3; shift 3
# A release blocker can disqualify a package between jobs. Never disturb
# the running child, replace a capture or claim a result for a cancelled job.
if [[ "$scope" == logs && -s "$R/hold.txt" ]];then
 printf '%s\t%s\t%s\n' "$(date -u +%FT%TZ)" "$key" 'not started, see hold.txt' | tee -a "$R/cancelled.tsv"
 exit 125
fi
mkdir -p "$R/$scope"
base=$R/$scope/$key
test ! -e "$base.txt"
export CPUSET=0-3 OPENBLAS_NUM_THREADS=1 PYTHONDONTWRITEBYTECODE=1
# PID 1 on the cloud host cannot reap retired browser helpers. Bound
# Playwright worker pools, not the browser's rendering or audio settings.
export PATH="$PWD/tests/storm_browser:$PATH" NODE_OPTIONS=--v8-pool-size=1 UV_THREADPOOL_SIZE=1
export GIT_CONFIG_COUNT=2 GIT_CONFIG_KEY_0=core.preloadindex GIT_CONFIG_VALUE_0=false GIT_CONFIG_KEY_1=index.threads GIT_CONFIG_VALUE_1=1
case "$scope/$key" in
 logs/ui-run|logs/pixel|film/*|control/*|repair/*)
   export PATH="$PWD/tests/storm_lean:$PATH"
   why="$why · 功能采集，合用网络服务进程" ;;
esac
case "$scope/$key" in
 film/*|repair/*|control/crew-*|control/drill|control/retail|control/state|control/held|control/clicks|control/weather|control/extras|control/overlay|control/warning|control/replay|control/mass|control/slot|control/stacks|control/fee)
   export STORM_COMPACT=1
   why="$why · 同进程图形服务，仅功能与媒体" ;;
esac
stamp=$(date -u +%FT%TZ)
fingerprint=$(sha256sum dist/Skybreak.html|cut -d' ' -f1)
game=$(git log -1 --format=%H -- dist/Skybreak.html)
if ! git diff --quiet HEAD -- dist/Skybreak.html; then game="trial@$game";fi
if [[ -n ${STORM_PROBE:-} ]];then fingerprint=$(sha256sum "$STORM_PROBE"|cut -d" " -f1); game="lab@$game";fi
meta=$(git ls-files -co --exclude-standard tests docs/handoff/afterstorm | grep -E '\.(py|js|sh|html)$|^tests/storm_(browser|lean)/(chromium|ffmpeg)$' |sort |xargs sha256sum |sha256sum|cut -d' ' -f1)
cmd=$(printf '%q ' "$@")
rc=0
python -B tests/storm_supervise.py taskset -c "$CPUSET" "$@" >"$base.txt" 2>&1 || rc=$?
printf '%s\t%s\t%s\t%s\t%s\t%s\t%s\t%s\t%s\t%s\n' "$stamp" "$(date -u +%FT%TZ)" "$game" "$fingerprint" "$meta" "$CPUSET" "$cmd" "$rc" "$scope/$key.txt" "$why" >>"$R/runs.tsv"
tail -6 "$base.txt"
exit "$rc"
