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
//   title      <- CSV title
//   excerpt    <- CSV subtitle, else meta_description, else the first sentence of the body
//   date       <- CSV published_at
//   body       <- CSV `content` (HTML, kept as-is -- Markdown allows inline HTML, and rehype-slug still adds
//                 heading ids). NOT the scraped body: the archive's bodyText includes the site chrome
//                 ("Home / Articles / Smart Locks & Entry ...") because FreshStore renders nav inside <main>.
//   category   <- derived from the archive: each /article-category/<slug> hub page links to its own articles, which
//                 is the only place that mapping exists. No CSV contains it.
//   cover      <- the article's og:image (or first in-content image) downloaded by the scraper, copied to
//                 posts/<slug>/cover.jpg so it sits beside index.md as the theme expects.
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

const args = process.argv.slice(2);
const flag = (n, d = null) => {
  const i = args.indexOf(`--${n}`);
  return i >= 0 && args[i + 1] && !args[i + 1].startsWith('--') ? args[i + 1] : d;
};
const WRITE = args.includes('--write');
const HERE = path.dirname(new URL(import.meta.url).pathname);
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
const articles = readCsv(pick('articles-'));
console.log(`articles CSV: ${articles.length} records`);

const exDir = path.join(ARCHIVE, 'extracted');
const load = (n) => (existsSync(path.join(exDir, `${n}.json`)) ? JSON.parse(readFileSync(path.join(exDir, `${n}.json`), 'utf8')) : []);
const scrapedArticles = load('articles');
const scrapedHubs = load('article-categories');
console.log(`archive: ${scrapedArticles.length} article pages, ${scrapedHubs.length} hub pages`);
if (!scrapedHubs.length) console.log('  ! no hub pages archived yet -- category assignment will be empty.\n    Run: node scrape-freshstore.mjs --run --images');

/* ---- category assignment, from the hub pages ------------------------------------------ */
const slugOf = (u) => { try { return new URL(u, 'https://mysecure.homes').pathname.replace(/\/$/, '').split('/').pop(); } catch { return null; } };
const titleCase = (s) => String(s).replace(/-/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase());

const hubs = scrapedHubs.map((h) => ({
  slug: slugOf(h.url),
  name: (h.h1 || titleCase(slugOf(h.url) || '')).trim(),
  articleSlugs: (h.internalLinks || []).filter((l) => l.startsWith('/articles/')).map((l) => slugOf(l)).filter(Boolean),
}));
const articleToHub = new Map();
for (const h of hubs) for (const s of h.articleSlugs) if (!articleToHub.has(s)) articleToHub.set(s, h.name);

/* ---- cover images ---------------------------------------------------------------------- */
const mediaRoot = path.join(ARCHIVE, 'media');
const localFor = (url) => {
  try { const u = new URL(url); const p = path.join(mediaRoot, u.host, u.pathname.replace(/^\//, '')); return existsSync(p) && statSync(p).isFile() ? p : null; }
  catch { return null; }
};
const scrapedBySlug = new Map(scrapedArticles.map((a) => [slugOf(a.url), a]));

/* Skip site chrome: logo, locale flags, footer furniture. */
const CHROME = /\/template\/|\/locale\/flag\/|logo|footer_/i;
function coverFor(slug) {
  const sc = scrapedBySlug.get(slug);
  if (!sc) return null;
  const candidates = [sc.ogImage, ...(sc.images || [])].filter(Boolean)
    .map((u) => { try { return new URL(u, sc.url).href; } catch { return null; } }).filter(Boolean)
    .filter((u) => !CHROME.test(u));
  for (const c of candidates) {
    const local = localFor(c);
    if (local) return { local, remote: c };
  }
  return null;
}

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
  const cover = coverFor(slug);
  const reasons = [];
  if (!cover) reasons.push('no cover image in the archive');
  if (!AUTHOR_NAME || !AUTHOR_ROLE) reasons.push('no author (pass --author-name and --author-role)');
  if (!category) reasons.push('no article-category could be derived from the archive');
  if (!body.trim()) reasons.push('empty body in the CSV');

  const rec = { slug, title: a.title, category, cover: cover?.remote ?? null, words: stripTags(body).split(/\s+/).filter(Boolean).length, reasons };
  if (reasons.length) { blocked.push(rec); continue; }

  const fm = [
    '---',
    `title: ${yaml(a.title)}`,
    `excerpt: ${yaml(a.subtitle || a.meta_description || firstSentence(body))}`,
    `category: ${yaml(category)}`,
    `date: ${(a.published_at || '').slice(0, 10) || new Date().toISOString().slice(0, 10)}`,
    'author:',
    `  name: ${yaml(AUTHOR_NAME)}`,
    `  role: ${yaml(AUTHOR_ROLE)}`,
    'tags: []',
    'cover:',
    '  src: ./cover.jpg',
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
    copyFileSync(cover.local, path.join(dir, 'cover.jpg'));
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
].join('\n');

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
  '## Ready',
  '',
  '| slug | category | words |',
  '|---|---|---:|',
  ...written.map((w) => `| \`${w.slug}\` | ${w.category} | ${w.words} |`),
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
  console.log(`\n  posts      -> ${path.join(OUT, 'posts')}/<slug>/{index.md,cover.jpg}`);
  console.log(`  categories -> ${path.join(OUT, 'config', 'categories.ts')}  (replaces the theme's placeholders)`);
  console.log(`  report     -> ${path.join(OUT, 'NEEDS-ATTENTION.md')}`);
} else {
  console.log('\n  Nothing written. Add --write (and --author-name/--author-role to unblock the byline).');
}
