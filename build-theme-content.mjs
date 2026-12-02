#!/usr/bin/env node
// Turn the FreshStore export + the site archive into content the semnal Astro theme can build.
//
//   node build-theme-content.mjs                 report what would be written, writes nothing
//   node build-theme-content.mjs --write         write it
//   ... --archive DIR     archive root from scrape-freshstore.mjs (default ./archive)
//   ... --out DIR         output root (default ./theme-content)
//
// Separate from scrape-freshstore.mjs on purpose: scraping is slow and rate-limited, so it is done once, while this
// transform is cheap and will be re-run many times as mappings and copy are corrected.
//
// WHERE EACH FIELD COMES FROM, and why
// The theme's content collection validates with Zod (src/content.config.ts), so a missing field is a build failure,
// not a warning. Required: title, excerpt, category (enum), date, author{name,role}, tags[], cover{src,alt,
// creditName,creditUrl}.
//
//   title      <- CSV title (the on-page h1)
//   seo.title  <- CSV meta_title, verbatim. This is the <title> Google indexed, and it differs from `title` on 60
//                 of 64 articles, so it must be carried separately or every one of those titles changes.
//   seo.description <- CSV meta_description, verbatim.
//   seo.canonical   <- https://mysecure.homes/articles/<slug>, apex, no trailing slash, as the live site emits.
//                 The theme's Zod schema strips keys it does not know, so `seo` is harmless until the schema and
//                 the <head> layout are extended to read it -- which they must be before launch.
//   excerpt    <- CSV subtitle, else meta_description, else the first sentence of the body
//   date       <- CSV published_at
//   body       <- CSV `content` (HTML, kept as-is -- Markdown allows inline HTML, and rehype-slug still adds
//                 heading ids). NOT the scraped body: the archive's bodyText includes the site chrome
//                 ("Home / Articles / Smart Locks & Entry ...") because FreshStore renders nav inside <main>.
//   category   <- derived from the archive: each /article-category/<slug> hub page links to its own articles, which
//                 is the only place that mapping exists. No CSV contains it.
//   cover      <- the article's og:image (or first in-content image) downloaded by the scraper, copied to
//                 posts/<slug>/cover.<ext> (original format kept: 42 of 64 are png/webp/jpeg) so it sits beside index.md as the theme expects.
//   author     <- NOT IN ANY SOURCE. See below.
//   tags       <- [] (FreshStore stored none: 0 distinct tags across 294 products)
//
// TWO THINGS THIS CANNOT INVENT
//   author  -- the articles CSV has no author column and the theme requires {name, role}. A real byline is also an
//              E-E-A-T requirement for a home-security site, which Google treats as YMYL. So this writes the byline
//              from --author-name/--author-role if given, and otherwise refuses to write that post.
//   cover   -- no images exist in the export. A post with no downloaded cover is NOT written; it is listed in
//              NEEDS-ATTENTION.md instead. Writing a post without a cover would fail the Astro build, and
//              substituting a placeholder would silently publish a page that looks broken.
// Both are reported per-post, so the gap is visible rather than guessed at.
import { mkdirSync, writeFileSync, readFileSync, existsSync, copyFileSync, readdirSync, statSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const args = process.argv.slice(2);
const flag = (n, d = null) => {
  const i = args.indexOf(`--${n}`);
  return i >= 0 && args[i + 1] && !args[i + 1].startsWith('--') ? args[i + 1] : d;
};
const WRITE = args.includes('--write');
/* fileURLToPath, not new URL(...).pathname: on Windows the latter yields "/E:/path", which
   path.dirname turns into "\\E:\\path" and nothing resolves. */
const HERE = path.dirname(fileURLToPath(import.meta.url));
const ARCHIVE = path.resolve(flag('archive', path.join(HERE, 'archive')));
const OUT = path.resolve(flag('out', path.join(HERE, 'theme-content')));
const AUTHOR_NAME = flag('author-name');
const AUTHOR_ROLE = flag('author-role');

/* ---- inputs -------------------------------------------------------------------------- */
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

const pick = (pattern) => {
  const f = readdirSync(HERE).find((x) => x.startsWith(pattern) && x.endsWith('.csv'));
  if (!f) throw new Error(`no CSV starting with "${pattern}" in ${HERE}`);
  return path.join(HERE, f);
};
/* Two article exports can sit side by side: the original, and a later one carrying cover_image_url. Prefer
   whichever actually has the cover columns, rather than whichever readdir happens to return first. */
function loadArticles() {
  const files = readdirSync(HERE).filter((f) => f.startsWith('articles') && f.endsWith('.csv'));
  if (!files.length) throw new Error(`no articles CSV in ${HERE}`);
  const parsed = files.map((f) => ({ file: f, rows: readCsv(path.join(HERE, f)) }));
  const withCovers = parsed.filter((p) => p.rows.length && 'cover_image_url' in p.rows[0]);
  const chosen = (withCovers.length ? withCovers : parsed).sort((a, b) => b.rows.length - a.rows.length)[0];
  const others = parsed.filter((p) => p.file !== chosen.file).map((p) => p.file);
  console.log(`articles CSV: ${chosen.file} -- ${chosen.rows.length} records` +
    (('cover_image_url' in (chosen.rows[0] ?? {})) ? ', with cover image urls' : ', NO cover image urls') +
    (others.length ? `  (ignoring ${others.join(', ')})` : ''));
  return chosen.rows;
}
const articles = loadArticles();

const exDir = path.join(ARCHIVE, 'extracted');
const load = (n) => (existsSync(path.join(exDir, `${n}.json`)) ? JSON.parse(readFileSync(path.join(exDir, `${n}.json`), 'utf8')) : []);
const scrapedArticles = load('articles');
const scrapedHubs = load('article-categories');
console.log(`archive: ${scrapedArticles.length} article pages, ${scrapedHubs.length} hub pages`);
if (!scrapedHubs.length) console.log('  ! no hub pages archived yet -- category assignment will be empty.\n    Run: node scrape-freshstore.mjs --run --images');

/* ---- category assignment, from the hub pages ------------------------------------------ */
const slugOf = (u) => { try { return new URL(u, 'https://mysecure.homes').pathname.replace(/\/$/, '').split('/').pop(); } catch { return null; } };
const titleCase = (s) => String(s).replace(/-/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase());

/* The URL contract. Every slug written must be one Google already has, or its folder becomes a new URL. */
const INDEXED = new Set(
  readFileSync(path.join(HERE, 'url-inventory.tsv'), 'utf8').split(/\r?\n/)
    .map((l) => l.split('\t')[1]).filter(Boolean)
    .map((u) => new URL(u).pathname.replace(/\/$/, '') || '/'),
);

const hubs = scrapedHubs.map((h) => ({
  slug: slugOf(h.url),
  name: (h.h1 || titleCase(slugOf(h.url) || '')).trim(),
  seoTitle: (h.title || '').trim(),
  seoDescription: (h.metaDescription || '').trim(),
  articleSlugs: (h.internalLinks || []).filter((l) => l.startsWith('/articles/')).map((l) => slugOf(l)).filter(Boolean),
}));
const articleToHub = new Map();
for (const h of hubs) for (const s of h.articleSlugs) if (!articleToHub.has(s)) articleToHub.set(s, h.name);

/* ---- cover images -----------------------------------------------------------------------
 * How a post's cover is chosen, and why it is not og:image.
 *
 * Every FreshStore page sets og:image to the same generic social card
 * (screenshots.freshstore.cloud/<id>/social-<hash>.jpg -- byte-identical across pages), so using it would give all
 * 64 posts the same picture. The real per-article images live under cdn.freshstore.cloud/article/images/<id>/<n>/
 * and their filenames are slug-like ("nest-video-doorbell-review-a-comprehensive-look.jpg"), so an article is
 * matched to its image by comparing those filename words with the article slug.
 *
 * The images are harvested from every archived page, not just the article's own: each /article-category/ hub lists
 * its articles with a thumbnail, so the 16 hubs alone supply covers for most of the 64 articles. That matters
 * because the live site rate-limits hard, and it means a partial archive still produces usable covers.
 */
const mediaRoot = path.join(ARCHIVE, 'media');

/* Site chrome and the generic social card are never a cover. */
const NOT_A_COVER = /\/template\/|\/locale\/flag\/|logo|footer_|screenshots\.freshstore\.cloud/i;

function walk(dir) {
  const out = [];
  if (!existsSync(dir)) return out;
  for (const e of readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, e.name);
    if (e.isDirectory()) out.push(...walk(full));
    else if (/\.(jpe?g|png|webp|gif)$/i.test(e.name)) out.push(full);
  }
  return out;
}

const STOP = new Set('the a an and or for of to in with your you how what why is are best top guide review 2024 2025 2026 width jpg jpeg png webp'.split(' '));
const tokens = (s) => new Set(String(s).toLowerCase().replace(/[^a-z0-9]+/g, ' ').split(' ').filter((w) => w.length > 2 && !STOP.has(w)));

/* Candidate images: every downloaded file that is not chrome, keyed by its filename tokens. */
const candidates = walk(mediaRoot)
  .filter((f) => !NOT_A_COVER.test(f.replace(mediaRoot, '')))
  .map((f) => ({ file: f, toks: tokens(path.basename(f)), article: /[\\/]article[\\/]images[\\/]/.test(f) }));
console.log(`media mirror: ${candidates.length} candidate image(s) (chrome and social cards excluded)`);

/* Covers come from the export when it supplies them, and are guessed only when it does not.
 *
 * The articles export now carries cover_image_url, og_image_url and thumbnail_image_url -- populated on all 64
 * articles, all per-article, and all on cdn.freshstore.cloud. That is an authoritative mapping, so it replaces the
 * filename-matching heuristic below for any row that has it.
 *
 * The heuristic stays for rows without those columns (an older export, or another entity type). Scoring per slug
 * alone was not enough there: "top-5-best-video-doorbells-for-2024" matched
 * "wired-battery-video-doorbells-comparison-for-your-home" on two generic tokens and stole the image that belonged
 * to "wired-vs-battery-video-doorbells", which matched on four. So pairs are scored, sorted, and taken only while
 * both the slug and the image are unclaimed, and a weak match is flagged for review rather than trusted.
 *
 * Note the export's og_image_url is a real per-article image, unlike the og:image meta tag on the live pages, which
 * is the same generic social card site-wide (screenshots.freshstore.cloud/<id>/social-<hash>.jpg).
 */
const MIN_HITS = 2;
const MIN_CONFIDENT = 3; // token hits at which a guessed match is trusted without review

/** Local file for a remote URL, if the archive downloaded it. */
const localForUrl = (url) => {
  try {
    const u = new URL(url);
    const f = path.join(mediaRoot, u.host, u.pathname.replace(/^\//, ''));
    return existsSync(f) && statSync(f).isFile() ? f : null;
  } catch { return null; }
};

function assignCovers(rows) {
  const out = new Map();
  const needGuess = [];
  for (const a of rows) {
    const slug = (a.slug || '').trim();
    if (!slug) continue;
    /* cover first, then thumbnail, then og -- all three are per-article in this export. */
    const declared = [a.cover_image_url, a.thumbnail_image_url, a.og_image_url]
      .map((u) => String(u ?? '').trim()).find(Boolean);
    if (declared) {
      out.set(slug, { remote: declared, local: localForUrl(declared), fromExport: true, confident: true, hits: null });
    } else {
      needGuess.push(slug);
    }
  }

  /* Only rows the export did not cover fall back to filename matching. */
  const pairs = [];
  for (const slug of needGuess) {
    const want = tokens(slug);
    if (!want.size) continue;
    for (const c of candidates) {
      let hits = 0;
      for (const t of want) if (c.toks.has(t)) hits++;
      if (hits < MIN_HITS) continue;
      const score = hits / Math.max(want.size, 1) + (c.article ? 0.25 : 0) - (c.toks.size > want.size * 3 ? 0.2 : 0);
      pairs.push({ slug, cand: c, hits, score });
    }
  }
  pairs.sort((a, b) => b.score - a.score || b.hits - a.hits);
  const usedImage = new Set();
  for (const p of pairs) {
    if (out.has(p.slug) || usedImage.has(p.cand.file)) continue;
    out.set(p.slug, {
      local: p.cand.file,
      remote: p.cand.file.replace(mediaRoot, 'https:/'),
      fromExport: false,
      hits: p.hits,
      confident: p.hits >= MIN_CONFIDENT,
    });
    usedImage.add(p.cand.file);
  }
  return out;
}

const covers = assignCovers(articles);
const fromExport = [...covers.values()].filter((v) => v.fromExport).length;
const lowConfidence = [...covers.values()].filter((v) => !v.confident).length;
const notDownloaded = [...covers.values()].filter((v) => !v.local).length;
console.log(`covers: ${covers.size} of ${articles.length}  (${fromExport} from the export's cover_image_url` +
  (lowConfidence ? `, ${lowConfidence} guessed and flagged` : '') + ')');
if (notDownloaded) console.log(`  ! ${notDownloaded} cover image(s) not downloaded yet -- run fetch-covers.mjs`);

/* ---- emit ------------------------------------------------------------------------------ */
const yaml = (s) => `"${String(s ?? '').replace(/\\/g, '\\\\').replace(/"/g, '\\"').replace(/\s+/g, ' ').trim()}"`;
const stripTags = (h) => String(h ?? '').replace(/<[^>]+>/g, ' ').replace(/&nbsp;/gi, ' ').replace(/&amp;/gi, '&').replace(/\s+/g, ' ').trim();
const firstSentence = (t) => (stripTags(t).match(/^.{40,220}?[.!?](\s|$)/) || [stripTags(t).slice(0, 180)])[0].trim();

const written = [], blocked = [];
for (const a of articles) {
  const slug = (a.slug || '').trim();
  if (!slug) continue;
  const body = a.content || '';
  const category = articleToHub.get(slug) ?? null;
  const cover = covers.get(slug) ?? null;
  const reasons = [];
  if (!cover) reasons.push('no cover image in the archive');
  else if (!cover.local) reasons.push(`cover known but not downloaded (${cover.remote.split('/').pop()}) -- run fetch-covers.mjs`);
  if (!AUTHOR_NAME || !AUTHOR_ROLE) reasons.push('no author (pass --author-name and --author-role)');
  if (!category) reasons.push('no article-category could be derived from the archive');
  if (!body.trim()) reasons.push('empty body in the CSV');
  if (!INDEXED.has(`/articles/${slug}`)) reasons.push(`/articles/${slug} is not in url-inventory.tsv -- would be a new URL`);
  if (!(a.meta_title || '').trim()) reasons.push('no meta_title -- the indexed <title> is unknown');

  const rec = {
    slug, title: a.title, category, cover: cover?.remote ?? null,
    coverFile: cover?.local ? path.basename(cover.local) : (cover ? cover.remote.split('/').pop() : null),
    coverHits: cover?.hits ?? 0,
    coverLowConfidence: Boolean(cover && !cover.confident),
    words: stripTags(body).split(/\s+/).filter(Boolean).length, reasons,
  };
  if (reasons.length) { blocked.push(rec); continue; }
  /* Keep the real format: a PNG or WebP renamed to .jpg is a lie the image pipeline may not forgive. */
  const coverName = `cover${(path.extname(cover.local) || ".jpg").toLowerCase()}`;

  const fm = [
    '---',
    `title: ${yaml(a.title)}`,
    'seo:',
    `  title: ${yaml(a.meta_title)}`,
    `  description: ${yaml(a.meta_description)}`,
    `  canonical: ${yaml(`https://mysecure.homes/articles/${slug}`)}`,
    `excerpt: ${yaml(a.subtitle || a.meta_description || firstSentence(body))}`,
    `category: ${yaml(category)}`,
    `date: ${(a.published_at || '').slice(0, 10) || new Date().toISOString().slice(0, 10)}`,
    'author:',
    `  name: ${yaml(AUTHOR_NAME)}`,
    `  role: ${yaml(AUTHOR_ROLE)}`,
    'tags: []',
    'cover:',
    `  src: ./${coverName}`,
    `  alt: ${yaml(a.title)}`,
    `  creditName: ${yaml('mysecure.homes')}`,
    `  creditUrl: ${yaml(`https://mysecure.homes/articles/${slug}`)}`,
    'trending: false',
    'draft: false',
    '---',
    '',
    body.trim(),
    '',
  ].join('\n');

  if (WRITE) {
    const dir = path.join(OUT, 'posts', slug);
    mkdirSync(dir, { recursive: true });
    writeFileSync(path.join(dir, 'index.md'), fm);
    copyFileSync(cover.local, path.join(dir, coverName));
  }
  written.push(rec);
}

/* The theme's category enum must be replaced with the real hubs, or every post fails validation. */
const catsTs = [
  '// Generated by build-theme-content.mjs from the archived /article-category/ hub pages.',
  '// Replaces the theme\'s placeholder tech-news sections. The enum gates post validation, so it must',
  '// contain exactly the categories the posts reference.',
  'export const categories = [',
  ...hubs.map((h) => `  ${JSON.stringify(h.name)},`),
  '] as const;',
  '',
  'export type Category = (typeof categories)[number];',
  '',
  'export const categoryDescriptions: Record<Category, string> = {',
  ...hubs.map((h) => `  ${JSON.stringify(h.name)}: "TODO: one-line standfirst for ${h.name}.",`),
  '};',
  '',
  '// The URL segment of each category, verbatim from the indexed /article-category/<slug> URLs. Routes must use',
  '// this, never a slugified name: "Alarm Systems" would slugify to alarm-systems, but the indexed URL is',
  '// /article-category/alarm-systems1718377002-4902.',
  'export const categorySlugs: Record<Category, string> = {',
  ...hubs.map((h) => `  ${JSON.stringify(h.name)}: ${JSON.stringify(h.slug)},`),
  '};',
  '',
  '// The <title> and meta description each category page carries today.',
  'export const categorySeo: Record<Category, { title: string; description: string }> = {',
  ...hubs.map((h) => `  ${JSON.stringify(h.name)}: ${JSON.stringify({ title: h.seoTitle, description: h.seoDescription })},`),
  '};',
  '',
].join('\n');
for (const h of hubs) if (!INDEXED.has(`/article-category/${h.slug}`)) console.log(`  ! /article-category/${h.slug} is not in url-inventory.tsv`);

const report = [
  '# Theme content build — what is ready and what is blocked',
  '',
  `Generated ${new Date().toISOString()} by \`build-theme-content.mjs\`.`,
  '',
  `- articles in the CSV: **${articles.length}**`,
  `- ready to write: **${written.length}**`,
  `- blocked: **${blocked.length}**`,
  `- hub categories derived from the archive: **${hubs.length}**`,
  '',
  '## Blocked posts, and why',
  '',
  'Each of these would fail the Astro build, because the theme validates front matter with Zod. Nothing was',
  'substituted or invented.',
  '',
  '| slug | words | missing |',
  '|---|---:|---|',
  ...blocked.map((b) => `| \`${b.slug}\` | ${b.words} | ${b.reasons.join('; ')} |`),
  '',
  '## Covers needing a human look',
  '',
  'Matched on only two shared words, so the image may belong to a different article. Each is assigned, but check it',
  'before publishing -- a wrong cover is visible on the page.',
  '',
  '| slug | image | token hits |',
  '|---|---|---:|',
  ...written.filter((w) => w.coverLowConfidence).map((w) => `| \`${w.slug}\` | \`${w.coverFile}\` | ${w.coverHits} |`),
  '',
  '## Ready',
  '',
  '| slug | category | words | cover |',
  '|---|---|---:|---|',
  ...written.map((w) => `| \`${w.slug}\` | ${w.category} | ${w.words} | ${w.coverLowConfidence ? '⚠️ review' : 'ok'} |`),
  '',
].join('\n');

if (WRITE) {
  mkdirSync(path.join(OUT, 'config'), { recursive: true });
  writeFileSync(path.join(OUT, 'config', 'categories.ts'), catsTs);
  writeFileSync(path.join(OUT, 'NEEDS-ATTENTION.md'), report);
}

console.log(`\n${WRITE ? 'WROTE' : 'DRY RUN'}  ready ${written.length} · blocked ${blocked.length} · hub categories ${hubs.length}`);
const why = {};
for (const b of blocked) for (const r of b.reasons) why[r] = (why[r] ?? 0) + 1;
for (const [r, c] of Object.entries(why).sort((a, b) => b[1] - a[1])) console.log(`    ${String(c).padStart(4)} × ${r}`);
if (WRITE) {
  console.log(`\n  posts      -> ${path.join(OUT, 'posts')}/<slug>/{index.md,cover.<ext>}`);
  console.log(`  categories -> ${path.join(OUT, 'config', 'categories.ts')}  (replaces the theme's placeholders)`);
  console.log(`  report     -> ${path.join(OUT, 'NEEDS-ATTENTION.md')}`);
} else {
  console.log('\n  Nothing written. Add --write (and --author-name/--author-role to unblock the byline).');
}
