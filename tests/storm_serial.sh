#!/usr/bin/env bash
# Serialise independent browser jobs on process-limited hosts. Retain
# commands, samples, assertions, exit codes and each command's environment.
set -eu
file=$1
shift
tmp=$(mktemp)
trap 'unlink "$tmp"' EXIT
sed -E -e 's/([)}]) &$/\1/' -e '/^[[:space:]]*[A-Za-z]+=\$!$/d' -e 's/^([[:space:]]*)wait .*;;$/\1:;;/' -e '/^[[:space:]]*wait /d' "$file" >"$tmp"
bash -n "$tmp"
bash "$tmp" "$@"
