#!/usr/bin/env bash
#
# Deploy mysecure.homes (Astro Node server on this host, behind nginx; mysecure-homes.service on 127.0.0.1:3015).
#
#   ./deploy.sh            build from the working tree, swap it in, restart
#   ./deploy.sh --pull     git pull --ff-only first
#   ./deploy.sh --install  npm ci first (after package.json / package-lock.json changed)
#
# The build goes into dist-new while the site keeps serving from dist; only when it succeeds are they swapped
# (the old build is kept in dist-prev) and the service restarted. If the restarted site does not answer 200, the old
# build is put back. Refuses a dirty working tree unless --allow-dirty (the tree IS production).
# Only one deploy runs at a time: a second one waits for the first (up to 20 minutes), then builds what is there by then.
# Prices and offers no longer need a deploy: the server reloads data/catalog.live.json (scripts/publish-live-catalog.sh).
# Deploy for code, the sitemap, redirects, category page text and price-history charts, which are built in.
set -euo pipefail
cd "$(dirname "$0")"

PULL=0; INSTALL=0; ALLOW_DIRTY=0
for a in "$@"; do
  case "$a" in
    --pull) PULL=1 ;;
    --install) INSTALL=1 ;;
    --allow-dirty) ALLOW_DIRTY=1 ;;
    *) echo "unknown flag: $a" >&2; exit 2 ;;
  esac
done

export PATH=/usr/local/lib/nodejs/current/bin:$PATH
export NODE_OPTIONS=--max-old-space-size=2048
# Build in UTC, like the other sites.
export TZ=UTC

# Two deploys at once delete each other's dist-new. The lock goes away with the process, so it is never left behind.
LOCK=/run/lock/mysecure-homes-deploy.lock
exec 9>"$LOCK"
if ! flock -n 9; then
  echo "another deploy is running -- waiting for it to finish"
  flock -w "${DEPLOY_LOCK_WAIT:-1200}" 9 || { echo "the other deploy is still running -- nothing was changed, try again later" >&2; exit 1; }
fi

[ "$PULL" = 1 ] && git pull --ff-only
if [ -n "$(git status --porcelain)" ] && [ "$ALLOW_DIRTY" = 0 ]; then
  echo "working tree is dirty -- commit, stash, or pass --allow-dirty" >&2
  git status --short >&2
  exit 1
fi
[ "$INSTALL" = 1 ] && npm ci --no-audit --no-fund

rm -rf dist-new
BUILD_LOG="$(mktemp -t mysecure-homes-build-XXXXXX.log)"
if ! OUT_DIR=./dist-new npm run build 2>&1 | tee "$BUILD_LOG"; then
  echo "build failed -- the previous build is still serving. Log: $BUILD_LOG" >&2
  rm -rf dist-new
  exit 1
fi
rm -f "$BUILD_LOG"

# Images are served from Cloudflare R2: put this build's covers and any new files there before it goes live.
[ -d scripts/r2/node_modules ] || npm ci --prefix scripts/r2 --no-audit --no-fund
if ! node scripts/r2/upload.mjs --deploy; then
  echo "image upload to R2 failed -- the previous build is still serving" >&2
  rm -rf dist-new
  exit 1
fi

# Never take the live build away without a new one to put in its place.
[ -f dist-new/server/entry.mjs ] || { echo "dist-new is missing -- the previous build is still serving" >&2; exit 1; }
rm -rf dist-prev
[ -d dist ] && mv dist dist-prev
mv dist-new dist
# Preserve Strapi updates across releases.
scripts/publish-live-catalog.sh
systemctl restart mysecure-homes.service

for _ in $(seq 1 20); do
  sleep 2
  # The home page is a ready-made file; /all-products also proves that the product data loads.
  code=$(curl -s -o /dev/null -w '%{http_code}' -m 20 http://127.0.0.1:3015/all-products || true)
  [ "$code" = "200" ] && code=$(curl -s -o /dev/null -w '%{http_code}' -m 20 http://127.0.0.1:3015/ || true)
  [ "$code" = "200" ] && { scripts/purge-cloudflare.sh || true; echo "deployed: $(git log --oneline -1)"; exit 0; }
done
echo "site did not return 200 after restart -- rolling back to the previous build" >&2
if [ -d dist-prev ]; then
  rm -rf dist-failed; mv dist dist-failed; mv dist-prev dist
  systemctl restart mysecure-homes.service
  echo "rolled back; the failed build is in dist-failed. Check: journalctl -u mysecure-homes -n 50 / /var/log/mysecure-homes.log" >&2
fi
exit 1
