#!/bin/bash
# Read-only GitHub download check. Run at the root of a full checkout.
set -euo pipefail
rev=${1:?pass the full review commit}
dest=${2:?pass an unused folder}
[[ $rev =~ ^[0-9a-f]{40}$ ]]
git cat-file -e "$rev^{commit}"
git merge-base --is-ancestor 4f3170981501a77365906f3593b863271de339e7 "$rev"
mkdir "$dest"
R=docs/reports/beta-7-final
for path in dist/Skybreak.html dist/Skybreak.zip dist/SHA256SUMS README.md docs/reports/README.md tests/audit7final.py \
 "$R"/{README.md,B7.csv,B7R.csv,B7F.csv,SHA256SUMS,performance.md,final.csv,memory.md,regression.md,external.md,replay.md,film.md,controls.md,response.md} \
 "$R"/history/{README.md,corrections.csv,mapped.txt} "$R"/extra/{before,after}/aligned.mp4 \
 "$R"/extra/{before,after}/tap.flac "$R"/extra/{before,after}-warning/warning.mp4 "$R"/extra/repeat/aligned.mp4 \
 "$R"/audit/{README.md,tables.txt,positive.txt,negative.txt} "$R"/suite/blind/{trials.flac,listening.csv}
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
