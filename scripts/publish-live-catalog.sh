#!/usr/bin/env bash
# Publish data/catalog.json to data/catalog.live.json, the copy the running server reads (src/lib/db.ts reloads it
# within ~15 s, no rebuild). Atomic: the server never sees a half-written file. Run only after the price guard passed:
# by deploy.sh with each deploy, and by the daily job (cronmanager scripts/prices-mysecure.sh) after it commits the export.
#   --keep-prev   also keep the replaced copy as data/catalog.live.json.prev (deploy.sh rolls back to it)
set -euo pipefail
cd "$(dirname "$0")/.."
node -e 'const c=JSON.parse(require("fs").readFileSync("data/catalog.json","utf8")); if(!c.products?.length) process.exit(1)' \
  || { echo "data/catalog.json does not parse or has no products: not published" >&2; exit 1; }
[ "${1:-}" = "--keep-prev" ] && [ -f data/catalog.live.json ] && cp -p data/catalog.live.json data/catalog.live.json.prev
cp data/catalog.json data/catalog.live.json.tmp
mv -f data/catalog.live.json.tmp data/catalog.live.json
echo "published data/catalog.live.json ($(git log -1 --format=%h -- data/catalog.json 2>/dev/null || echo uncommitted))"
