#!/usr/bin/env bash
# Tests purge-cloudflare.sh against a fake Cloudflare. Sends nothing to the real one.
set -u
S=$(cd "$(dirname "$0")" && pwd)/purge-cloudflare.sh; T=$(mktemp -d); trap 'kill $W 2>/dev/null; rm -rf "$T"' EXIT
cat > "$T/fake.py" <<'P'
import http.server, sys
class H(http.server.BaseHTTPRequestHandler):
    def do_POST(s):
        body = s.rfile.read(int(s.headers['Content-Length'])).decode()
        open(sys.argv[1] + '/seen', 'w').write(s.path + ' ' + body)
        good = s.headers.get('Authorization') == 'Bearer good'
        s.send_response(200 if good else 403); s.end_headers()
        s.wfile.write(b'{"success": true}' if good else b'{"success":false,"errors":[{"message":"Authentication error"}]}')
    def log_message(s, *a): pass
srv = http.server.HTTPServer(('127.0.0.1', 0), H)
open(sys.argv[1] + '/port', 'w').write(str(srv.server_port)); srv.serve_forever()
P
python3 "$T/fake.py" "$T" & W=$!
for _ in $(seq 50); do [ -s "$T/port" ] && break; sleep 0.1; done
export TOKEN_FILE=$T/token API=http://127.0.0.1:$(cat "$T/port")
F=0; run(){ OUT=$(bash "$S" 2>&1); RC=$?; }; ok(){ if eval "$2"; then echo "ok   $1"; else echo "FAIL $1 | rc=$RC $OUT"; F=1; fi; }
run; ok "says so without a token" '[ $RC = 1 ] && grep -q "no token" <<<"$OUT" && [ ! -f $T/seen ]'
echo good > "$T/token"; run; ok "clears this zone" '[ $RC = 0 ] && grep -q "^/zones/d3bc1e8a6815ea3ff122d95f3428bee7/purge_cache .*purge_everything" $T/seen'
echo wrong > "$T/token"; run; ok "reports a refusal without showing the token" '[ $RC = 1 ] && grep -q "Authentication error" <<<"$OUT" && ! grep -q wrong <<<"$OUT"'
echo good > "$T/token"; API=http://127.0.0.1:1; run; ok "reports no connection" '[ $RC = 1 ] && grep -q "no answer" <<<"$OUT"'
exit $F
