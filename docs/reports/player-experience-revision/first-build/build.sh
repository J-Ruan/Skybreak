set -eu
git diff --check
python build.py
git diff --stat -- src dist
unzip -p dist/Skybreak.zip | cmp - dist/Skybreak.html
(cd dist;sha256sum Skybreak.html Skybreak.zip >SHA256SUMS;cat SHA256SUMS)
python tests/verify.py
