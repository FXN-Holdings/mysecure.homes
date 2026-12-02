#!/usr/bin/env node
// Archive mysecure.homes before the FreshStore account lapses.
//
//   node scrape-freshstore.mjs --list                 what would be fetched, fetches nothing
//   node scrape-freshstore.mjs --run                  fetch + extract (HTML, text, metadata)
//   node scrape-freshstore.mjs --run --images         ...and download every image to media/
//   ... --only <type>        pages | articles | article-categories | categories | products | brands
//   ... --limit N            stop after N urls
//   ... --delay MS           gap between requests (default 2500)
//   ... --out DIR            output root (default ./archive)
//
// WHY THIS EXISTS
// The FreshStore CSV export holds text and SEO metadata only. It does not hold:
//   - images (0 image columns in products.csv; the 2 in article bodies point at cdn.freshstore.cloud)
//   - prices or retailer offers (the AggregateOffer schema on the live pages has no CSV source)
//   - the 11 static pages (/about, /contact, /special-offers, ...) -- no CSV at all
//   - the 16 /article-category/ hub pages -- no CSV at all
//   - the product -> category mapping (products.csv has no category column)
// All of that exists only on the live site, and only until the account is closed. This captures it.
//
// ACCESS NOTES, measured 3 Dec 2026
// The site is behind BunnyCDN with bot protection:
//   - a non-browser User-Agent gets HTTP 403          -> a browser UA is sent on every request
//   - bursts of requests get HTTP 429                 -> requests are serialised with a delay and retried
// So this is deliberately slow: one request at a time. 421 urls at 2.5s is about 18 minutes. Do not parallelise it;
// getting rate-limited mid-archive is worse than waiting.
//
// OUTPUT (under --out)
//   raw/<type>/<slug>.html     the page exactly as served, for anything found missing later
//   extracted/<type>.json      title, meta, canonical, h1, breadcrumbs, body text/html, images, offers, categories
//   media/<host>/<path>        downloaded images, original paths preserved
//   manifest.json              every url with status, bytes, timing, and what was extracted
//   FAILURES.txt               anything that did not come back 200, for a second pass
//   covers/<slug>/cover.jpg    the one image each article needs for the theme (see below)
//
// THEME HANDOFF
// The site is being rebuilt on the semnal Astro theme, whose posts are a folder per post with the image beside the
// Markdown (src/content/posts/<slug>/{index.md,cover.jpg}) and whose Zod schema makes `cover` mandatory -- a post
// without one fails the build. So each article's cover is written to covers/<slug>/cover.jpg, ready to copy into
// place. build-theme-content.mjs assembles the Markdown and reports any post still missing a cover rather than
// substituting a placeholder.
import { mkdirSync, writeFileSync, existsSync, readFileSync, appendFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const args = process.argv.slice(2);
const flag = (n, d = null) => {
  const i = args.indexOf(`--${n}`);
  return i >= 0 && args[i + 1] && !args[i + 1].startsWith('--') ? args[i + 1] : d;
};
const RUN = args.includes('--run');
const IMAGES = args.includes('--images');
const ONLY = flag('only');
const LIMIT = Number(flag('limit', '0')) || 0;
const DELAY = Number(flag('delay', '2500'));
const OUT = path.resolve(flag('out', './archive'));
/* fileURLToPath, not new URL(...).pathname: on Windows the latter yields "/E:/path", which
   path.dirname turns into "\\E:\\path" and nothing resolves. */
const HERE = path.dirname(fileURLToPath(import.meta.url));
const INVENTORY = path.join(HERE, 'url-inventory.tsv');

const safeSlug = (s) => (s || 'index').replace(/[^A-Za-z0-9._-]/g, '_').slice(0, 150);

const UA = 'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36';
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

if (!existsSync(INVENTORY)) {
  console.error(`error: ${INVENTORY} not found. It is the 421-url list built from sitemap.xml.`);
  process.exit(1);
}
let urls = readFileSync(INVENTORY, 'utf8').split('\n').filter(Boolean).map((l) => {
  const [type, url] = l.split('\t');
  return { type: type.trim(), url: (url || '').trim() };
}).filter((r) => r.url);
if (ONLY) urls = urls.filter((r) => r.type === ONLY);
if (LIMIT) urls = urls.slice(0, LIMIT);

/* RESUME. The live site's bot protection means a single pass will not finish: expect many partial runs. A url whose
   raw HTML is already on disk is skipped, so every pass adds to the archive instead of starting over. --force
   re-fetches regardless. */
const FORCE = args.includes('--force');
const already = (type, url) => {
  const slug = safeSlug(new URL(url).pathname.replace(/\/$/, '').split('/').pop());
  return existsSync(path.join(OUT, 'raw', type, `${slug}.html`));
};
if (!FORCE) {
  const before = urls.length;
  urls = urls.filter((r) => !already(r.type, r.url));
  const done = before - urls.length;
  if (done) console.log(`resume: ${done} already archived, ${urls.length} to go (--force re-fetches everything)`);
}

const byType = {};
for (const r of urls) byType[r.type] = (byType[r.type] ?? 0) + 1;
console.log(`${RUN ? 'RUN' : 'LIST'}  ${urls.length} url(s): ${Object.entries(byType).map(([k, v]) => `${k} ${v}`).join(', ')}`);
console.log(`  delay ${DELAY}ms · images ${IMAGES ? 'ON' : 'off'} · out ${OUT}`);
if (!RUN) {
  console.log('\nNothing fetched. Add --run (and --images to pull the media too).');
  console.log(`Estimated time: ~${Math.ceil((urls.length * DELAY) / 60000)} min at this delay.`);
  process.exit(0);
}

/** One GET with a browser UA, retrying 429/5xx with a widening backoff. */
async function get(url, tries = 7) {
  for (let i = 0; i < tries; i++) {
    try {
      const r = await fetch(url, {
        headers: {
          'user-agent': UA,
          accept: 'text/html,application/xhtml+xml,application/xml;q=0.9,image/avif,image/webp,*/*;q=0.8',
          'accept-language': 'en-GB,en;q=0.9',
          'accept-encoding': 'gzip, deflate, br',
          'sec-ch-ua': '"Chromium";v="131", "Not_A Brand";v="24"',
          'sec-ch-ua-mobile': '?0',
          'sec-ch-ua-platform': '"Windows"',
          'sec-fetch-dest': 'document',
          'sec-fetch-mode': 'navigate',
          'sec-fetch-site': 'none',
          'sec-fetch-user': '?1',
          'upgrade-insecure-requests': '1',
        },
        redirect: 'follow',
      });
      if (r.status === 429 || r.status >= 500) {
        /* Exponential with jitter, and patient: the limiter punishes bursts for minutes, not seconds. */
        const wait = Math.round(Math.min(DELAY * 2 ** (i + 1), 180000) * (0.75 + Math.random() * 0.5));
        console.log(`    ${r.status} -- backing off ${wait}ms`);
        await sleep(wait);
        continue;
      }
      return { status: r.status, buf: Buffer.from(await r.arrayBuffer()), type: r.headers.get('content-type') || '' };
    } catch (e) {
      if (i === tries - 1) return { status: 0, buf: Buffer.alloc(0), type: '', error: String(e.message).slice(0, 120) };
      await sleep(DELAY * (i + 2));
    }
  }
  return { status: 429, buf: Buffer.alloc(0), type: '' };
}

const one = (h, re) => (h.match(re) || [])[1]?.trim() ?? null;
const decode = (s) => String(s ?? '')
  .replace(/&nbsp;/gi, ' ').replace(/&amp;/gi, '&').replace(/&quot;/gi, '"')
  .replace(/&#39;|&apos;/gi, "'").replace(/&lt;/gi, '<').replace(/&gt;/gi, '>');
const textOf = (html) => decode(String(html)
  .replace(/<script[\s\S]*?<\/script>/gi, ' ').replace(/<style[\s\S]*?<\/style>/gi, ' ')
  .replace(/<\/(p|div|li|h[1-6]|tr)>/gi, '\n').replace(/<br\s*\/?>/gi, '\n')
  .replace(/<[^>]+>/g, ' ')).replace(/[ \t]+/g, ' ').replace(/\n{3,}/g, '\n\n').trim();

/** Everything worth keeping from one page. */
function extract(html, url) {
  const out = { url };
  out.title = decode(one(html, /<title[^>]*>([\s\S]*?)<\/title>/i));
  out.metaDescription = one(html, /<meta[^>]+name="description"[^>]+content="([^"]*)"/i);
  out.metaKeywords = one(html, /<meta[^>]+name="keywords"[^>]+content="([^"]*)"/i);
  out.canonical = one(html, /<link[^>]+rel="canonical"[^>]+href="([^"]*)"/i);
  out.ogTitle = one(html, /property="og:title"[^>]*content="([^"]*)"/i);
  out.ogImage = one(html, /property="og:image"[^>]*content="([^"]*)"/i);
  out.robots = one(html, /<meta[^>]+name="robots"[^>]+content="([^"]*)"/i);
  out.h1 = decode(one(html, /<h1[^>]*>([\s\S]*?)<\/h1>/i));
  out.h2 = [...html.matchAll(/<h2[^>]*>([\s\S]*?)<\/h2>/gi)].map((m) => decode(textOf(m[1]))).filter(Boolean).slice(0, 25);

  /* JSON-LD carries the offers and ratings that no CSV has. */
  out.jsonLd = [];
  for (const m of html.matchAll(/<script[^>]+application\/ld\+json[^>]*>([\s\S]*?)<\/script>/gi)) {
    try { out.jsonLd.push(JSON.parse(m[1].trim())); } catch { /* keep going */ }
  }

  /* Main body: prefer <main>/<article>, else the whole document. */
  const body = one(html, /<main[^>]*>([\s\S]*)<\/main>/i) ?? one(html, /<article[^>]*>([\s\S]*)<\/article>/i) ?? html;
  out.bodyHtml = body;
  out.bodyText = textOf(body);
  out.words = out.bodyText.split(/\s+/).filter(Boolean).length;

  out.images = [...new Set([...html.matchAll(/<img[^>]+src="([^"]+)"/gi)].map((m) => m[1])
    .filter((s) => /^https?:\/\//.test(s) || s.startsWith('/')))];
  out.internalLinks = [...new Set([...html.matchAll(/href="(\/[^"#?]*)"/g)].map((m) => m[1]))];
  out.externalLinks = [...new Set([...html.matchAll(/href="(https?:\/\/[^"]+)"/g)].map((m) => m[1]))]
    .filter((u) => !u.includes('mysecure.homes')).slice(0, 60);
  /* Breadcrumbs give the product -> category mapping the export is missing. */
  const crumbs = one(html, /<[^>]+id="navigation-breadcrumbs"[^>]*>([\s\S]*?)<\/(?:nav|div|ol|ul)>/i);
  out.breadcrumbs = crumbs ? [...crumbs.matchAll(/href="([^"]+)"[^>]*>([\s\S]*?)</g)].map((m) => ({ href: m[1], label: decode(textOf(m[2])) })) : [];
  return out;
}

const safe = safeSlug;
for (const d of ['raw', 'extracted', 'media']) mkdirSync(path.join(OUT, d), { recursive: true });

const manifest = [];
const extractedByType = {};
const seenImages = new Set();
let n = 0, ok = 0, failed = 0, imgOk = 0, imgFail = 0;

for (const { type, url } of urls) {
  n += 1;
  const t0 = Date.now();
  const r = await get(url);
  const slug = safe(new URL(url).pathname.replace(/\/$/, '').split('/').pop());
  const row = { type, url, status: r.status, bytes: r.buf.length, ms: Date.now() - t0 };

  if (r.status === 200 && /html/i.test(r.type)) {
    const html = r.buf.toString('utf8');
    mkdirSync(path.join(OUT, 'raw', type), { recursive: true });
    writeFileSync(path.join(OUT, 'raw', type, `${slug}.html`), html);
    const ex = extract(html, url);
    (extractedByType[type] ??= []).push(ex);
    row.words = ex.words;
    row.images = ex.images.length;
    row.jsonLd = ex.jsonLd.length;
    ok += 1;
    console.log(`  ok   [${n}/${urls.length}] ${type}/${slug.slice(0, 44).padEnd(44)} ${ex.words}w ${ex.images.length}img`);

    /* The one cover the theme needs: og:image first, else the first in-content image, skipping site chrome. */
    if (IMAGES && (type === 'articles' || type === 'article-categories')) {
      const CHROME = /\/template\/|\/locale\/flag\/|logo|footer_/i;
      const chosen = [ex.ogImage, ...(ex.images || [])].filter(Boolean)
        .map((u) => { try { return new URL(u, url).href; } catch { return null; } })
        .filter((u) => u && !CHROME.test(u))[0];
      if (chosen) {
        await sleep(300);
        const cr = await get(chosen, 2);
        if (cr.status === 200 && cr.buf.length) {
          const dir = path.join(OUT, 'covers', slug);
          mkdirSync(dir, { recursive: true });
          writeFileSync(path.join(dir, 'cover.jpg'), cr.buf);
          row.cover = chosen;
          imgOk += 1;
        } else { imgFail += 1; row.coverFailed = chosen; }
      } else { row.coverFailed = '(no non-chrome image on the page)'; }
    }

    if (IMAGES) {
      for (const src of ex.images) {
        const abs = src.startsWith('http') ? src : new URL(src, url).href;
        if (seenImages.has(abs)) continue;
        seenImages.add(abs);
        await sleep(300);
        const ir = await get(abs, 2);
        if (ir.status === 200 && ir.buf.length) {
          const u = new URL(abs);
          const dest = path.join(OUT, 'media', u.host, u.pathname.replace(/^\//, '') || 'index');
          mkdirSync(path.dirname(dest), { recursive: true });
          writeFileSync(dest, ir.buf);
          imgOk += 1;
        } else { imgFail += 1; }
      }
    }
  } else {
    failed += 1;
    row.error = r.error ?? `HTTP ${r.status}`;
    appendFileSync(path.join(OUT, 'FAILURES.txt'), `${r.status}\t${type}\t${url}\n`);
    console.log(`  FAIL [${n}/${urls.length}] ${type}/${slug} -- ${row.error}`);
  }
  manifest.push(row);
  if (n < urls.length) await sleep(DELAY);
}

for (const [type, rows] of Object.entries(extractedByType)) {
  writeFileSync(path.join(OUT, 'extracted', `${type}.json`), JSON.stringify(rows, null, 2));
}
writeFileSync(path.join(OUT, 'manifest.json'), JSON.stringify({
  at: new Date().toISOString(), urls: urls.length, ok, failed,
  images: { downloaded: imgOk, failed: imgFail, distinct: seenImages.size }, rows: manifest,
}, null, 2));

console.log(`\ndone: ${ok} ok, ${failed} failed${IMAGES ? ` | images ${imgOk} ok, ${imgFail} failed (${seenImages.size} distinct)` : ''}`);
console.log(`  raw html   -> ${path.join(OUT, 'raw')}`);
console.log(`  extracted  -> ${path.join(OUT, 'extracted')}`);
if (IMAGES) console.log(`  media      -> ${path.join(OUT, 'media')}`);
if (IMAGES) console.log(`  covers     -> ${path.join(OUT, 'covers')}/<slug>/cover.jpg  (theme-ready)`);
console.log(`  manifest   -> ${path.join(OUT, 'manifest.json')}`);
if (failed) console.log(`  failures   -> ${path.join(OUT, 'FAILURES.txt')} (re-run with --only <type> for a second pass)`);
