#!/usr/bin/env bash
# Tests auto-release.sh in a throwaway repo with a fake export, deploy and web server.
set -u
S=$(cd "$(dirname "$0")" && pwd)/auto-release.sh; T=$(mktemp -d); trap 'kill $W 2>/dev/null; rm -rf "$T"' EXIT
export GIT_AUTHOR_NAME=t GIT_AUTHOR_EMAIL=t@t GIT_COMMITTER_NAME=t GIT_COMMITTER_EMAIL=t@t
git init -q --bare -b main "$T/o"; git clone -q "$T/o" "$T/s" 2>/dev/null; cd "$T/s"; git checkout -q -B main
mkdir -p src/content/posts/a src/data data; mkdir -p "$T/cms/a" "$T/web"; echo a > src/content/posts/a/index.md; echo a > "$T/cms/a/index.md"; echo x > app.ts; echo '{}' > data/catalog.json; echo 1 > src/data/cover-focus.json
cat > package.json <<P
{"scripts":{"content:sync":"[ ! -f $T/badsync ] && rm -rf src/content/posts/* && cp -r $T/cms/* src/content/posts/"}}
P
cat > deploy.sh <<P
#!/usr/bin/env bash
exec 9>$T/lock; flock -n 9 || exit 1
[ -f $T/baddeploy ] && exit 1
[ -f $T/late ] && { mkdir $T/cms/late; mv $T/late $T/cms/late/index.md; }
npm run --silent content:sync || exit 1
echo x >> $T/deploys; ls src/content/posts > src/data/cover-focus.json; rm -rf $T/web/articles; mkdir $T/web/articles; cp -r src/content/posts/* $T/web/articles/; rm -rf $T/web/articles/nopage
P
chmod +x deploy.sh; git add -A; git commit -qm i; git push -q origin main
P=$((20000+RANDOM%20000)); (cd "$T/web"; exec python3 -m http.server $P >/dev/null 2>&1) & W=$!
export SITE_DIR=$T/s STATE_DIRECTORY=$T/st LOCK=$T/lock BASE=http://127.0.0.1:$P PUBLISHED_CMD="cat $T/pub" ALERT=$T/alert
printf '#!/bin/sh\necho "$1" >> %s/alerts\n' "$T" > "$T/alert"; chmod +x "$T/alert"; touch "$T/alerts"
pub(){ echo "$1 $(echo "$2" | md5sum | cut -c1-32)" > "$T/pub"; }; run(){ OUT=$(bash "$S" "$@" 2>&1); RC=$?; }
n(){ [ -f "$T/deploys" ] && wc -l < "$T/deploys" || echo 0; }; F=0; ok(){ if eval "$2"; then echo "ok   $1"; else echo "FAIL $1 | rc=$RC deploys=$(n) | $OUT"; F=1; fi; }
clean(){ [ -z "$(git status --porcelain)" ] && [ "$(git rev-parse HEAD)" = "$(git -C "$T/o" rev-parse main)" ]; }
pub 1 a; run; ok "refuses without a starting point" '[ $RC = 1 ]'
run --mark-current; run; ok "no change, no release" '[ $RC = 0 ] && [ "$(n)" = 0 ]'
mkdir -p $T/cms/b; echo b > $T/cms/b/index.md; pub 2 b; run; ok "waits one run" '[ "$(n)" = 0 ]'
run; ok "releases, commits and pushes a new article" '[ $RC = 0 ] && [ "$(n)" = 1 ] && clean && git ls-files | grep -q posts/b/'
run; ok "does not release twice" '[ "$(n)" = 1 ]'
mkdir -p $T/cms/c; echo c > $T/cms/c/index.md; pub 3 c; run; echo y >> app.ts; run; ok "waits for unfinished code" '[ $RC = 0 ] && [ "$(n)" = 1 ] && grep -q "uncommitted" <<<"$OUT"'
run; ok "says so only once" '[ -z "$OUT" ] && [ ! -s $T/alerts ]'
echo 1 > $T/st/waiting-since; run; run; ok "one email after hours of waiting" '[ "$(grep -c waiting $T/alerts)" = 1 ]'
git checkout -q app.ts; echo '{"p":1}' > data/catalog.json; run; ok "goes on when the folder is clean, price seed allowed" '[ "$(n)" = 2 ] && clean'
mkdir -p $T/cms/c; echo c2 > $T/cms/c/index.md; pub 3 c2; run; (flock 9; sleep 3) 9>$T/lock & sleep 0.5; run; ok "waits for another release" 'grep -q "another release" <<<"$OUT" && [ "$(n)" = 2 ]'; wait $!
touch $T/late; run; ok "commits an article published during the build" '[ "$(n)" = 3 ] && clean && git ls-files | grep -q posts/late/'
pub 4 late; run; run; ok "no second build for it" '[ "$(n)" = 3 ] && grep -q "Nothing changed" <<<"$OUT"'
touch $T/badsync; pub 5 bad; run; run; ok "reports a refused export" '[ $RC = 1 ] && grep -q refused <<<"$OUT"'; run; run; run; ok "stops after three tries, with one email" '[ "$(grep -c "could not" $T/alerts)" = 1 ] && [ $RC = 0 ] && [ -z "$OUT" ] && [ "$(n)" = 3 ]'
rm $T/badsync; mkdir -p $T/cms/d; echo d > $T/cms/d/index.md; pub 5 d; touch $T/baddeploy; run; run; ok "reports a failed build" '[ $RC = 1 ] && grep -q "build or restart" <<<"$OUT"'
rm $T/baddeploy; run; ok "retry builds although the export is already committed" '[ $RC = 0 ] && [ "$(n)" = 4 ] && clean'
rm -r $T/cms/d; pub 4 u; run; run; ok "removes an unpublished article" '[ "$(n)" = 5 ] && clean && ! git ls-files | grep -q posts/d/'
pub 0 z; run; run; ok "refuses a mass removal" '[ "$(n)" = 5 ] && grep -q "at once" <<<"$OUT"'
git reset -q --hard origin/main; echo z >> app.ts; git commit -qam "Half a feature"; mkdir -p $T/cms/e; echo e > $T/cms/e/index.md; pub 5 e; run; run; ok "waits for commits that are not on GitHub" '[ "$(n)" = 5 ] && grep -q "Half a feature" <<<"$OUT"'
git push -q origin main; run; ok "goes on once they are pushed" '[ "$(n)" = 6 ] && clean'
mkdir $T/cms/nopage; echo n > $T/cms/nopage/index.md; pub 6 n; run; run; ok "emails about a page that does not load" '[ "$(n)" = 7 ] && grep -q "does not load" $T/alerts && clean'
exit $F
