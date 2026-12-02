#!/usr/bin/env node
// Download the article cover images the export names, straight from cdn.freshstore.cloud.
//
//   node fetch-covers.mjs                 report what would be downloaded, fetches nothing
//   node fetch-covers.mjs --run           download them
//   ... --out DIR       archive root (default ./archive) -- images land in <out>/media/<host>/<path>
//   ... --delay MS      gap between requests (default 1200)
//   ... --force         re-download files already on disk
//   ... --which cover|thumbnail|og|all    which column(s) to fetch (default cover)
//
// WHY THIS EXISTS
// The later articles export carries cover_image_url, og_image_url and thumbnail_image_url, populated on all 64
// articles and all pointing at cdn.freshstore.cloud. That is an exact, authoritative slug -> image mapping, so the
// covers no longer have to be recovered by crawling article pages or guessing from filenames. This fetches those
// urls directly.
//
// It preserves each image's original host and path under <out>/media/, which is the layout build-theme-content.mjs
// looks in, and is also the layout to mirror into R2 later so old image urls keep resolving.
//
// ACCESS NOTE
// cdn.freshstore.cloud refuses requests that do not look like a browser (403 to a bare curl), so browser-ish headers
// and a referer are sent, and requests are serialised with a delay. Rate limiting is still possible, so 429 and 5xx
// are retried with a widening backoff, and anything still failing is listed at the end for a second pass. Re-running
// skips files already downloaded, so passes accumulate.
import { mkdirSync, writeFileSync, existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const args = process.argv.slice(2);
const flag = (n, d = null) => {
  const i = args.indexOf(`--${n}`);
  return i >= 0 && args[i + 1] && !args[i + 1].startsWith('--') ? args[i + 1] : d;
};
const RUN = args.includes('--run');
const FORCE = args.includes('--force');
const HERE = path.dirname(fileURLToPath(import.meta.url));
const OUT = path.resolve(flag('out', path.join(HERE, 'archive')));
const DELAY = Number(flag('delay', '1200'));
const WHICH = flag('which', 'cover');

const COLUMNS = { cover: ['cover_image_url'], thumbnail: ['thumbnail_image_url'], og: ['og_image_url'],
  all: ['cover_image_url', 'thumbnail_image_url', 'og_image_url'] }[WHICH];
if (!COLUMNS) { console.error('error: --which must be cover, thumbnail, og or all'); process.exit(2); }

const UA = 'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36';
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

function readCsv(file) {
  const text = readFileSync(file, 'utf8');
  const rows = [];
  let row = [], field = '', q = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (q) {
      if (c === '"' && text[i + 1] === '"') { field += '"'; i++; }
      else if (c === '"') q = false;
      else field += c;
    } else if (c === '"') q = true;
    else if (c === ',') { row.push(field); field = ''; }
    else if (c === '\n') { row.push(field); rows.push(row); row = []; field = ''; }
    else if (c !== '\r') field += c;
  }
  if (field || row.length) { row.push(field); rows.push(row); }
  const head = rows.shift().map((h) => h.replace(/^﻿/, '').trim());
  return rows.filter((r) => r.length > 1).map((r) => Object.fromEntries(head.map((h, i) => [h, r[i] ?? ''])));
}

/* Prefer whichever articles export actually carries the image columns. */
const files = readdirSync(HERE).filter((f) => f.startsWith('articles') && f.endsWith('.csv'));
if (!files.length) { console.error(`error: no articles CSV in ${HERE}`); process.exit(1); }
const parsed = files.map((f) => ({ file: f, rows: readCsv(path.join(HERE, f)) }));
const withCovers = parsed.filter((p) => p.rows.length && 'cover_image_url' in p.rows[0]);
if (!withCovers.length) {
  console.error('error: no articles CSV here has a cover_image_url column.');
  console.error(`       found: ${files.join(', ')}`);
  console.error('       Export the articles again with the cover image columns included.');
  process.exit(1);
}
const chosen = withCovers.sort((a, b) => b.rows.length - a.rows.length)[0];
console.log(`articles CSV: ${chosen.file} -- ${chosen.rows.length} records`);

const wanted = [];
const seen = new Set();
for (const r of chosen.rows) {
  for (const col of COLUMNS) {
    const url = String(r[col] ?? '').trim();
    if (!url || seen.has(url)) continue;
    seen.add(url);
    let dest;
    try {
      const u = new URL(url);
      dest = path.join(OUT, 'media', u.host, u.pathname.replace(/^\//, ''));
    } catch { continue; }
    wanted.push({ slug: r.slug, col, url, dest, have: existsSync(dest) && statSync(dest).size > 0 });
  }
}
const todo = FORCE ? wanted : wanted.filter((w) => !w.have);
console.log(`${RUN ? 'RUN' : 'LIST'}  ${wanted.length} image url(s) from "${COLUMNS.join(', ')}" · ${wanted.length - todo.length} already on disk · ${todo.length} to fetch`);
console.log(`  out ${path.join(OUT, 'media')} · delay ${DELAY}ms`);
if (!RUN) {
  console.log(`\nNothing fetched. Add --run.  Estimated ~${Math.max(1, Math.ceil((todo.length * DELAY) / 60000))} min.`);
  process.exit(0);
}

async function get(url, tries = 5) {
  for (let i = 0; i < tries; i++) {
    try {
      const r = await fetch(url, {
        headers: {
          'user-agent': UA,
          accept: 'image/avif,image/webp,image/apng,image/*,*/*;q=0.8',
          'accept-language': 'en-GB,en;q=0.9',
          referer: 'https://mysecure.homes/',
          'sec-fetch-dest': 'image',
          'sec-fetch-mode': 'no-cors',
          'sec-fetch-site': 'cross-site',
        },
      });
      if (r.status === 429 || r.status >= 500) {
        const wait = Math.round(Math.min(DELAY * 2 ** (i + 1), 120000) * (0.75 + Math.random() * 0.5));
        console.log(`    ${r.status} -- backing off ${wait}ms`);
        await sleep(wait);
        continue;
      }
      return { status: r.status, buf: Buffer.from(await r.arrayBuffer()) };
    } catch (e) {
      if (i === tries - 1) return { status: 0, buf: Buffer.alloc(0), error: String(e.message).slice(0, 120) };
      await sleep(DELAY * (i + 2));
    }
  }
  return { status: 429, buf: Buffer.alloc(0) };
}

let ok = 0, failed = 0;
const failures = [];
for (let i = 0; i < todo.length; i++) {
  const w = todo[i];
  const r = await get(w.url);
  if (r.status === 200 && r.buf.length) {
    mkdirSync(path.dirname(w.dest), { recursive: true });
    writeFileSync(w.dest, r.buf);
    ok += 1;
    console.log(`  ok   [${i + 1}/${todo.length}] ${String(w.slug).slice(0, 46).padEnd(46)} ${(r.buf.length / 1024).toFixed(0)}KB`);
  } else {
    failed += 1;
    failures.push(`${r.status || r.error}\t${w.slug}\t${w.url}`);
    console.log(`  FAIL [${i + 1}/${todo.length}] ${String(w.slug).slice(0, 46).padEnd(46)} ${r.error ?? `HTTP ${r.status}`}`);
  }
  if (i < todo.length - 1) await sleep(DELAY);
}

if (failures.length) {
  mkdirSync(OUT, { recursive: true });
  writeFileSync(path.join(OUT, 'COVER-FAILURES.txt'), failures.join('\n') + '\n');
}
console.log(`\ndone: ${ok} downloaded, ${failed} failed`);
console.log(`  media -> ${path.join(OUT, 'media')}`);
if (failed) console.log(`  failures -> ${path.join(OUT, 'COVER-FAILURES.txt')}  (re-run to retry just those)`);
if (ok) console.log('\nNext: node build-theme-content.mjs');
