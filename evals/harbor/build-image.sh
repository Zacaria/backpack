#!/bin/sh
# Builds bagaj-eval:latest from the current worker code (or from $1, a git ref).
set -eu
here=$(cd "$(dirname "$0")" && pwd)
repo=$(cd "$here/../.." && pwd)
ctx=$(mktemp -d "${TMPDIR:-/tmp}/bagaj-eval-XXXXXX")
find "$here/image" -maxdepth 1 -type f -exec cp {} "$ctx"/ \;
mkdir -p "$ctx/migrations" "$repo/dist"
cp "$repo"/worker/migrations/*.sql "$ctx/migrations/"
(cd "$repo" && npx wrangler deploy --dry-run --outdir "$ctx/worker" >/dev/null)
rm -f "$ctx/worker/index.js.map" "$ctx/worker/README.md"
sg docker -c "docker build -q -t bagaj-eval:latest '$ctx'"
rm -rf "$ctx"
