#!/usr/bin/env bash
# Puts articles live after somebody publishes them in Strapi, on their publish date or right away when that has passed.
# Run every minute by mysecure-auto-release.timer. Setup, checks and how to pause it: README.md, "Automatic article release".
#
# Nothing here publishes in Strapi: a person still approves every article there. The Strapi export itself holds an
# article back until its date (early() in scripts/hubs/publish.cjs of strapi.fxnstudio.com), so manual deploys do too.
# Copied from nxtsmarthome.com.au, scripts/auto-release.sh.
# Order: wait until Strapi has been quiet for one run -> export -> commit the export -> ./deploy.sh -> check -> push.
set -Eeuo pipefail

SITE_DIR=${SITE_DIR:-/opt/sites/mysecure.homes}
STATE=${STATE_DIRECTORY:-/var/lib/mysecure-auto-release}
LOCK=${LOCK:-/run/lock/mysecure-homes-deploy.lock}   # shared with deploy.sh
BASE=${BASE:-http://127.0.0.1:3015}
ALERT=${ALERT:-/opt/scripts/backups/alert.py}   # emails the owner
MAX_TRIES=3
MAX_REMOVED=3
ALERT_AFTER=10800   # seconds of waiting for the same reason
# Files the Strapi export and the build write. Changes anywhere else are somebody's unfinished work.
OWNED=(src/content/posts data/catalog.json src/data/cover-focus.json)

cd "$SITE_DIR"
mkdir -p "$STATE"
read_state() { cat "$STATE/$1" 2>/dev/null || true; }
save_state() { printf '%s\n' "$2" > "$STATE/$1.tmp"; mv -f "$STATE/$1.tmp" "$STATE/$1"; }
# Log a reason for waiting once, not every minute.
wait_for() {
  if [ "$(read_state waiting)" != "$1" ]; then echo "Waiting: $1"; save_state waiting "$1"; save_state waiting-since "$(date +%s)"
  elif [ -f "$STATE/waiting-since" ] && (( $(date +%s) - $(read_state waiting-since) > ALERT_AFTER )); then
    rm -f "$STATE/waiting-since"; alert "article is waiting to go live" "$1"
  fi
  exit 0
}
alert() { "$ALERT" "mysecure.homes: $1" "$2
Log on the server: journalctl -u mysecure-auto-release" || true; }

# "<number of published articles> <fingerprint>". Publishing replaces the published row, so any publication changes it,
# and so does the day on which an article's publish date arrives.
published() {
  if [ -n "${PUBLISHED_CMD:-}" ]; then bash -c "$PUBLISHED_CMD"; return; fi
  (cd / && runuser -u postgres -- psql -X -At -F ' ' -v ON_ERROR_STOP=1 -p 5436 -d strapi -c "
    select count(*), md5(coalesce(string_agg(a.id || ':' || a.published_at || ':' || (coalesce(a.published_date, '-infinity') <= (now() at time zone 'Australia/Perth')::date), ',' order by a.id), ''))
    from articles a join articles_channels_lnk l on l.article_id = a.id join channels c on c.id = l.channel_id
    where a.published_at is not null and c.domain = 'mysecure.homes'")
}

now=$(published)
[[ $now =~ ^[0-9]+\ [0-9a-f]{32}$ ]] || { echo "Could not read the published articles from Strapi" >&2; exit 1; }
if [ "${1:-}" = --mark-current ]; then
  save_state released "$now"; rm -f "$STATE"/{pending,tries,waiting}; echo "Marked as live: ${now%% *} articles"; exit 0
fi
last=$(read_state released)
[ -n "$last" ] || { echo "No starting point. Run once: scripts/auto-release.sh --mark-current" >&2; exit 1; }
if [ "$now" = "$last" ]; then rm -f "$STATE"/{pending,tries,waiting}; exit 0; fi

# Several articles published in a row go out in one release.
if [ "$(read_state pending)" != "$now" ]; then save_state pending "$now"; rm -f "$STATE/tries"; exit 0; fi

tries=$(read_state tries); tries=${tries:-0}
(( tries < MAX_TRIES )) || exit 0   # already reported; publishing again in Strapi, or deleting the tries file, starts over

removed=$(( ${last%% *} - ${now%% *} ))
(( removed <= MAX_REMOVED )) || wait_for "$removed articles were unpublished at once. Release by hand if that is right: ./deploy.sh"

exec 8>"$LOCK"
flock -n 8 || wait_for "another release or price update is running"
other=$(git status --porcelain -- . $(printf ':(exclude)%s ' "${OWNED[@]}"))
[ -z "$other" ] || wait_for "the site folder has uncommitted changes: $(tr -s '\n ' ' ' <<< "$other" | cut -c1-300)"
[ "$(git branch --show-current)" = main ] || wait_for "the site folder is not on the main branch"
git diff --cached --quiet || wait_for "the site folder has staged changes"
unpushed=$(git log origin/main..HEAD --format=%s | grep -v '^Publish from Strapi: ' || true)
[ -z "$unpushed" ] || wait_for "the site folder has commits that are not on GitHub: $(tr -s '\n ' ' ' <<< "$unpushed" | cut -c1-300)"
rm -f "$STATE"/{waiting,waiting-since}

save_state tries $(( tries + 1 ))
failed() {
  trap - ERR
  echo "FAILED (try $(( tries + 1 )) of $MAX_TRIES): $1. The website still shows the previous version." >&2
  (( tries + 1 < MAX_TRIES )) || alert "article could not go live" "$1. The website still shows the previous version. Nothing is tried again until an article is published in Strapi."
  exit 1
}
trap 'failed "stopped at line $LINENO"' ERR

commit_export() {
  git add -A -- "${OWNED[@]}"
  git diff --cached --quiet && return 0
  local n; n=$(git diff --cached --name-only -- src/content/posts | wc -l)
  git diff --cached --name-status --no-renames -- src/content/posts | sed 's/^/  /'
  git commit -q -m "Publish from Strapi: $n file(s) changed" -m "Exported by scripts/auto-release.sh after publication in Strapi."
}

echo "Strapi changed: ${last%% *} -> ${now%% *} published articles"
start=$(git rev-parse HEAD)
npm run --silent content:sync || failed "the Strapi export was refused; the line above names the article and the reason"
commit_export
if (( tries == 0 )) && [ "$(git rev-parse HEAD)" = "$start" ]; then
  echo "Nothing changed for the website"; save_state released "$now"; rm -f "$STATE"/{pending,tries}; exit 0
fi

flock -u 8; exec 8>&-   # deploy.sh takes the same lock
./deploy.sh || failed "the website build or restart failed"
commit_export           # an article published during the build is exported by that build

# The website is live from here on, so a problem below must not trigger another build.
trap - ERR
save_state released "$now"; rm -f "$STATE"/{pending,tries}
while read -r file; do
  [ -f "$file" ] || continue
  slug=$(basename "$(dirname "$file")")
  curl -fsS -o /dev/null -m 30 --retry 3 -H 'Host: mysecure.homes' "$BASE/articles/$slug" || { echo "Check this article, its page does not load: $slug" >&2; alert "article page does not load" "$slug"; }
done < <(git diff --name-only "$start" HEAD -- 'src/content/posts/*/index.md')
git push -q origin HEAD:main || echo "Live, but the commit was not pushed to GitHub. Bring the folder up to date and push." >&2
echo "Live: $(git log -1 --format='%h %s')"
