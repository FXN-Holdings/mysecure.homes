#!/usr/bin/env bash
# Empties Cloudflare's cache for mysecure.homes, so a release shows at once. Called by deploy.sh; safe to run by hand.
# The token (permission: Cache Purge on this zone only) is the only line of TOKEN_FILE. It stays out of .env.local because
# the website itself does not need it. Setup: README.md, "Cloudflare cache".
# Exits 1 with a reason when the cache was not emptied. The pages then refresh by themselves within about a minute.
set -uo pipefail
ZONE=d3bc1e8a6815ea3ff122d95f3428bee7   # mysecure.homes
TOKEN_FILE=${TOKEN_FILE:-/root/.config/cloudflare/mysecure-cache-purge.token}
API=${API:-https://api.cloudflare.com/client/v4}
fail() { echo "Cloudflare cache not cleared: $1. Pages can show the previous version for about a minute." >&2; exit 1; }

[ -s "$TOKEN_FILE" ] || fail "no token in $TOKEN_FILE"
token=$(tr -d '[:space:]' < "$TOKEN_FILE") || fail "cannot read $TOKEN_FILE"
# The token goes in through stdin: an argument would show in the process list.
answer=$(printf 'Authorization: Bearer %s\n' "$token" |
  curl -sS --max-time 15 --retry 2 -X POST -H @- -H 'Content-Type: application/json' \
    --data '{"purge_everything":true}' "$API/zones/$ZONE/purge_cache" 2>&1) || fail "no answer from Cloudflare"
grep -qE '"success": *true' <<< "$answer" || fail "Cloudflare refused it: $(tr -d '\n' <<< "$answer" | cut -c1-200)"
echo "Cloudflare cache cleared"
