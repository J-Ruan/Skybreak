#!/bin/bash
# Rebuild the 64-voice Web Audio module. Zig 0.14.1 is a developer dependency
# only. Normal builds embed the checked-in, byte-verified export.
set -eu
zig=${ZIG:-zig}
test "$("$zig" version)" = 0.14.1
tmp=$(mktemp -d)
"$zig" cc -target wasm32-freestanding -O3 -nostdlib -fno-builtin -Wl,--no-entry -Wl,--export-dynamic -Wl,--strip-all -Wl,--export-memory src/mix.c -o "$tmp/mix.wasm"
sha256sum "$tmp/mix.wasm" assets/mix.wasm
cmp "$tmp/mix.wasm" assets/mix.wasm
