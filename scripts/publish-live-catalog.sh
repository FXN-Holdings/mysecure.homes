#!/usr/bin/env bash
# Deployments only seed a missing catalog. The Strapi runner supplies a guarded export.
set -euo pipefail
cd "$(dirname "$0")/.."
live=data/catalog.live.json
source=data/catalog.json
if (( $# == 0 )); then
  [[ ! -f $live ]] || exit 0
elif [[ $# == 2 && $1 == --from ]]; then
  source=$2
else
  exit 2
fi
tmp=$(mktemp "$live.stage-XXXXXXXX")
trap 'rm -f "$tmp" "$tmp.history"' EXIT
install -m 644 "$source" "$tmp"
node -e 'const c=JSON.parse(require("fs").readFileSync(process.argv[1])); if(!c.products?.length || !Array.isArray(c.direct_links)) process.exit(1)' "$tmp"
if [[ ! -f $live ]]; then
  ln "$tmp" "$live"
  exit 0
fi
cp -p "$live" "$live.prev"
mv -f "$tmp" "$live"
if ! (cmp "$source" "$live" &&
  node --input-type=module -e '
    import {buildPriceHistory} from "./src/lib/price-history-build.mjs"
    console.log(JSON.stringify(buildPriceHistory(new URL(".", import.meta.url))))
  ' > "$tmp.history" &&
  curl -fsS --max-time 20 -o /dev/null http://127.0.0.1:3015/all-products &&
  mv -f "$tmp.history" "$live.history"); then
  mv -f "$live.prev" "$live"
  echo 'Publication failed. Restored previous live catalog.' >&2
  exit 1
fi
