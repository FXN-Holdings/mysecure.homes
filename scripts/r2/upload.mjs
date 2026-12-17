#!/usr/bin/env node
// Puts this site's images in its Cloudflare R2 bucket. Settings: config.json next to this file.
//
//   node <this folder>/upload.mjs             create the bucket if it does not exist, upload new and changed files,
//                                             check every checksum, write the manifest
//   node <this folder>/upload.mjs --dry-run   only say what would be uploaded
//   node <this folder>/upload.mjs --deploy    the same upload, but leave the manifest alone (deploys need a clean git tree)
//
// Run `npm ci` in this folder once, and `node_modules/.bin/wrangler login` if this machine is not logged in.
// Local files are never deleted or changed, and nothing is ever deleted from the bucket.
import { execFile } from 'node:child_process';
import { createHash } from 'node:crypto';
import { existsSync, readdirSync, readFileSync, renameSync, writeFileSync } from 'node:fs';
import { dirname, extname, join, relative, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { promisify } from 'node:util';
import { getPlatformProxy } from 'wrangler';

const run = promisify(execFile);
const here = dirname(fileURLToPath(import.meta.url));
const config = JSON.parse(readFileSync(join(here, 'config.json'), 'utf8'));
const root = resolve(here, config.root);
const dryRun = process.argv.includes('--dry-run');
const deploy = process.argv.includes('--deploy');
const TYPES = {
  '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.webp': 'image/webp',
  '.avif': 'image/avif', '.gif': 'image/gif', '.ico': 'image/x-icon', '.mp4': 'video/mp4', '.webm': 'video/webm',
};
const DEFAULT_CACHE = 'public, max-age=86400, stale-while-revalidate=3600';
const typeOf = (name) => TYPES[extname(name).toLowerCase()];

/** Every media file below the configured folders: bucket key -> { file, cacheControl }. */
function localFiles() {
  const files = new Map();
  for (const { from, to, cacheControl = DEFAULT_CACHE } of config.folders) {
    const base = resolve(root, from);
    if (!existsSync(base)) {
      console.warn(`skipped, not on this machine: ${from}`);
      continue;
    }
    for (const entry of readdirSync(base, { recursive: true, withFileTypes: true })) {
      if (!entry.isFile() || !typeOf(entry.name)) continue;
      const file = join(entry.parentPath, entry.name);
      files.set(`${to}/${relative(base, file).split(sep).join('/')}`, { file, cacheControl });
    }
  }
  return files;
}

async function ensureBucket() {
  const wrangler = join(here, 'node_modules/.bin/wrangler');
  try {
    await run(wrangler, ['r2', 'bucket', 'info', config.bucket], { cwd: here });
    console.log(`using the existing bucket ${config.bucket}`);
    return;
  } catch (error) {
    // Only a missing bucket may lead to a new one; a login or network problem must stop here.
    const text = `${error.stdout ?? ''}${error.stderr ?? ''}`;
    if (!/10006|does not exist/i.test(text)) throw new Error(`cannot read bucket ${config.bucket}: ${text.trim()}`);
  }
  if (dryRun) {
    console.log(`would create bucket ${config.bucket}`);
    return false;
  }
  await run(wrangler, ['r2', 'bucket', 'create', config.bucket], { cwd: here });
  await run(wrangler, ['r2', 'bucket', 'domain', 'add', config.bucket, '--domain', new URL(config.baseUrl).hostname,
    '--zone-id', config.zoneId, '--min-tls', '1.2', '--force'], { cwd: here });
  console.log(`created bucket ${config.bucket}, served at ${config.baseUrl}`);
}

async function inventory(r2) {
  const objects = new Map();
  let cursor;
  do {
    const page = await r2.list({ cursor });
    for (const object of page.objects) objects.set(object.key, object.etag);
    cursor = page.truncated ? page.cursor : undefined;
  } while (cursor);
  return objects;
}

const local = localFiles();
if ((await ensureBucket()) === false) process.exit(0);
const proxy = await getPlatformProxy({ remoteBindings: true, persist: false, configPath: join(here, 'wrangler.json') });
try {
  const r2 = proxy.env.MEDIA;
  const before = await inventory(r2);
  const queue = [...local.keys()].sort();
  const sums = new Map();
  let next = 0;
  let uploaded = 0;
  await Promise.all(Array.from({ length: 16 }, async () => {
    while (next < queue.length) {
      const key = queue[next++];
      const { file, cacheControl } = local.get(key);
      const data = readFileSync(file);
      const md5 = createHash('md5').update(data).digest('hex');
      sums.set(key, md5);
      if (before.get(key) === md5) continue;
      uploaded++;
      if (dryRun) continue;
      for (let retry = 0; ; retry++) {
        try {
          await r2.put(key, data, { md5, httpMetadata: { contentType: typeOf(key), cacheControl } });
          break;
        } catch (error) {
          if (retry >= 4) throw new Error(`${key}: ${error.message}`);
          await new Promise((done) => setTimeout(done, 1000 * 2 ** retry));
        }
      }
      if (uploaded % 500 === 0) console.log(`  uploaded ${uploaded}`);
    }
  }));
  if (dryRun) {
    console.log(`${uploaded} of ${local.size} local file(s) would be uploaded`);
  } else {
    const after = await inventory(r2);
    const bad = [...sums].filter(([key, md5]) => after.get(key) !== md5).map(([key]) => key);
    if (bad.length) throw new Error(`${bad.length} file(s) missing or different in R2, e.g. ${bad.slice(0, 5).join(', ')}`);
    if (config.manifest && !deploy) {
      const file = resolve(root, config.manifest);
      const files = [...after.keys()].filter(typeOf).sort();
      writeFileSync(`${file}.tmp`, `${JSON.stringify({ bucket: config.bucket, baseUrl: config.baseUrl, files }, null, 1)}\n`);
      renameSync(`${file}.tmp`, file);
    }
    console.log(`uploaded ${uploaded}, checked ${sums.size}, bucket now holds ${after.size} file(s)`);
  }
} finally {
  await proxy.dispose();
}
