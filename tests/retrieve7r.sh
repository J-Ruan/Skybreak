#!/bin/bash
# Read-only GitHub download check. Run at the root of a full checkout.
set -euo pipefail
rev=${1:?pass the full review commit}
dest=${2:?pass an unused folder}
[[ $rev =~ ^[0-9a-f]{40}$ ]]
git cat-file -e "$rev^{commit}"
git merge-base --is-ancestor 69872311c9625097066e63b7e9d63c7c188106e0 "$rev"
mkdir "$dest"
R=docs/reports/beta-7-revision
for path in dist/Skybreak.html dist/Skybreak.zip dist/SHA256SUMS README.md \
 "$R"/{README.md,checklist.csv,crosswalk.csv,performance.md,final.csv,memory.md,regression.md,external.md,replay.md} \
 "$R"/film/README.md "$R"/film/{before,after}-bottom/aligned.mp4 \
 "$R"/film/{before,after}-retap/aligned.mp4 "$R"/film/{before,after}-warning/warning.mp4 \
 "$R"/film/{gate,short}/actions.mp4 "$R"/film/repeat/aligned.mp4
do
  file="$dest/$path"
  mkdir -p "$(dirname "$file")"
  curl -fLsS --retry 2 "https://github.com/J-Ruan/test1/raw/$rev/$path" -o "$file" ||
    curl -fLsS --retry 2 "https://raw.githubusercontent.com/J-Ruan/test1/$rev/$path" -o "$file"
  git show "$rev:$path" | cmp - "$file"
  (cd "$dest" && sha256sum "$path")
done
(
  cd "$dest/dist"
  sha256sum -c SHA256SUMS
  test "$(unzip -Z1 Skybreak.zip)" = Skybreak.html
  unzip -p Skybreak.zip | cmp - Skybreak.html
  echo "ZIP single member matches standalone HTML"
)
echo "Matched $rev"
