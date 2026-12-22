#!/usr/bin/env bash
# Single forward run. A second invocation refuses an existing matrix.
# After a driver failure resume the missing child only, preserving failures.
set -euo pipefail
T=$(realpath "$1")
GAME=$2
R=docs/reports/afterstorm
export GIT_CONFIG_COUNT=2 GIT_CONFIG_KEY_0=core.preloadindex GIT_CONFIG_VALUE_0=false GIT_CONFIG_KEY_1=index.threads GIT_CONFIG_VALUE_1=1
export OMP_NUM_THREADS=1 OPENBLAS_NUM_THREADS=1 PYTHONDONTWRITEBYTECODE=1
bash tests/storm_final.sh "$T" "$GAME"
for k in matrix events;do
 bash tests/storm_run.sh "recount-$k" logs 同版原始数据独立复算 python tests/storm_recount.py "$k" || echo "review recount-$k"
done
for size in 568x320 320x568 844x390 1920x1080 inspect;do
 bash tests/storm_media.sh "$T" "$size" || echo "review media $size"
done
for tag in art diagnostics paths regression;do
 bash tests/storm_follow.sh "$T" "$GAME" "$tag" || echo "review supplemental $tag"
done
if [[ $(find "$R/film" -name '*.mp4'|wc -l) == 9 ]];then
 bash tests/storm_run.sh decode logs 全部原声实录解码与画面索引 python tests/storm_decode.py "$GAME"
fi
git diff --exit-code "$GAME" -- src assets dist build.py
date -u
