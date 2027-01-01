/**
 * When each article's text was last really rewritten, from the Git history: the newest commit that replaced at least
 * a tenth of the words below the header fields. Small corrections, moved text, new pictures and header changes do not
 * count, so the date never claims a refresh that did not happen. Used at build time only (articles are ready-made files).
 */
import { execFileSync } from "node:child_process";

const base = "src/content/posts";
const updated = new Map<string, Date>();

const git = (args: string[], input?: string) =>
  execFileSync("git", args, { input, maxBuffer: 1 << 28, stdio: ["pipe", "pipe", "ignore"] });

/** The words a reader sees: no header fields, tags or link addresses. */
const words = (text: string) =>
  text
    .replace(/^---\n[\s\S]*?\n---\n/, "")
    .replace(/<[^>]+>|\]\([^)]*\)/g, " ")
    .match(/[\p{L}\p{N}]+/gu) ?? [];

/** The share of an article's words that its earlier version did not have. */
function newShare(now: string[], before: string[]): number {
  const left = new Map<string, number>();
  for (const word of before) left.set(word, (left.get(word) ?? 0) + 1);
  let added = 0;
  for (const word of now) {
    const count = left.get(word) ?? 0;
    if (count) left.set(word, count - 1);
    else added++;
  }
  return now.length ? added / now.length : 0;
}

try {
  // Newest first: every version of every article.
  const versions: { slug: string; date: string; spec: string }[] = [];
  let commit = "";
  let date = "";
  const log = git([
    "log",
    "--no-renames",
    "--diff-filter=AM",
    "--format=@%H %cI",
    "--name-only",
    "--",
    `${base}/*/index.md`,
  ]);
  for (const line of log.toString().split("\n")) {
    if (line.startsWith("@")) [commit, date] = line.slice(1).split(" ");
    const slug = /\/posts\/([^/]+)\/index\.md$/.exec(line)?.[1];
    if (slug) versions.push({ slug, date, spec: `${commit}:${base}/${slug}/index.md` });
  }

  const files = git(
    ["cat-file", "--batch"],
    versions.map((version) => version.spec).join("\n") + "\n",
  );
  const history = new Map<string, { date: string; words: string[] }[]>();
  let at = 0;
  for (const { slug, date } of versions) {
    const end = files.indexOf(10, at);
    const size = Number(files.toString("utf8", at, end).split(" ")[2]);
    const text = files.toString("utf8", end + 1, end + 1 + size);
    at = end + size + 2;
    history.set(slug, [...(history.get(slug) ?? []), { date, words: words(text) }]);
  }

  for (const [slug, list] of history) {
    const change = list.find(
      (version, i) => list[i + 1] && newShare(version.words, list[i + 1].words) >= 0.1,
    );
    if (change) updated.set(slug, new Date(change.date));
  }
} catch {
  // Not a Git checkout: articles keep their publish date.
}

/** The date of the last rewrite, or the publish date when there was none after it. */
export function modifiedDate(slug: string, published: Date): Date {
  const change = updated.get(slug);
  return change && change > published ? change : published;
}
