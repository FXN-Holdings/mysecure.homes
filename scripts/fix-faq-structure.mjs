#!/usr/bin/env node
/**
 * Fix FAQ sections in article markdown files.
 *
 * Rewrites blocks like:
 *   ## FAQ
 *   **Question text?** Answer text here.
 *
 * To the proper h3+p format the accordion script expects:
 *   ## Frequently Asked Questions
 *   ### Question text?
 *   Answer text here.
 *
 * Also renames bare "## FAQ" to "## Frequently Asked Questions".
 * Skips files that already use h3 format.
 * Run with --dry-run to preview changes without writing.
 */

import { readFileSync, writeFileSync, readdirSync, statSync } from "fs";
import { join, relative } from "path";

const DRY_RUN = process.argv.includes("--dry-run");
const VERBOSE = process.argv.includes("--verbose") || DRY_RUN;

const POSTS_DIR = new URL("../src/content/posts", import.meta.url).pathname;

/** Walk a directory and return all index.md paths. */
function findMarkdownFiles(dir) {
  const results = [];
  for (const entry of readdirSync(dir)) {
    const full = join(dir, entry);
    if (statSync(full).isDirectory()) {
      const index = join(full, "index.md");
      try {
        statSync(index);
        results.push(index);
      } catch {}
    }
  }
  return results;
}

/**
 * Process one file's content.
 * Returns { changed: boolean, content: string, fixes: string[] }
 */
function processFile(raw) {
  const lines = raw.split("\n");
  const out = [];
  const fixes = [];
  let inFaq = false;

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];

    // Detect FAQ h2 heading
    if (/^##\s+(FAQ|FAQs|Frequently Asked Questions)\s*$/i.test(line)) {
      inFaq = true;
      // Normalize the heading
      out.push("## Frequently Asked Questions");
      if (line.trim() !== "## Frequently Asked Questions") {
        fixes.push(`Renamed "${line.trim()}" → "## Frequently Asked Questions"`);
      }
      continue;
    }

    // Leaving FAQ section: next h2
    if (inFaq && /^##\s/.test(line) && !/^###/.test(line)) {
      inFaq = false;
    }

    if (!inFaq) {
      out.push(line);
      continue;
    }

    // Already a proper h3 — leave as-is, file is already structured
    if (/^###\s/.test(line)) {
      out.push(line);
      continue;
    }

    // Bold Q&A line: **Question?** Answer text
    // Also handles **Question?** on its own line (no answer on same line)
    const boldQA = line.match(/^\*\*(.+?)\*\*\s*(.*)/);
    if (boldQA) {
      const questionRaw = boldQA[1].trim();
      const answerRaw = boldQA[2].trim();

      // Split question from answer at the last `?` in the bold part
      // The question is everything up to and including the `?`
      const qMark = questionRaw.lastIndexOf("?");
      let question, inlineAnswer;

      if (qMark !== -1) {
        question = questionRaw.slice(0, qMark + 1).trim();
        const afterQ = questionRaw.slice(qMark + 1).trim();
        // anything after `?` in the bold is prepended to the answer
        inlineAnswer = [afterQ, answerRaw].filter(Boolean).join(" ").trim();
      } else {
        // No `?` — treat the whole bold as the question
        question = questionRaw;
        inlineAnswer = answerRaw;
      }

      fixes.push(`Restructured: "${question}"`);
      out.push(`### ${question}`);
      out.push("");

      if (inlineAnswer) {
        out.push(inlineAnswer);
      } else {
        // Answer may be on the next line(s) — collect until blank line or next bold/heading
        let j = i + 1;
        const answerLines = [];
        while (j < lines.length) {
          const next = lines[j];
          if (next === "" || /^(\*\*|##|###)/.test(next)) break;
          answerLines.push(next.trim());
          j++;
        }
        if (answerLines.length) {
          out.push(answerLines.join(" "));
          i = j - 1; // skip consumed lines
        }
      }

      out.push("");
      continue;
    }

    out.push(line);
  }

  const newContent = out.join("\n");
  // Collapse triple+ blank lines to double
  const cleaned = newContent.replace(/\n{3,}/g, "\n\n");
  return { changed: cleaned !== raw, content: cleaned, fixes };
}

// ── Main ────────────────────────────────────────────────────────────────────

const files = findMarkdownFiles(POSTS_DIR);
let totalFixed = 0;
let totalSkipped = 0;

for (const filePath of files) {
  const raw = readFileSync(filePath, "utf8");

  // Quick check: does it even have a FAQ section with bold format?
  if (!/^##\s+(FAQ|FAQs|Frequently Asked Questions)/im.test(raw)) {
    continue;
  }

  const { changed, content, fixes } = processFile(raw);

  if (!changed) {
    if (VERBOSE) console.log(`  skip  ${relative(POSTS_DIR, filePath)} (already structured)`);
    totalSkipped++;
    continue;
  }

  if (VERBOSE || DRY_RUN) {
    console.log(`\n  ${DRY_RUN ? "[DRY RUN] would fix" : "fixed"} ${relative(POSTS_DIR, filePath)}`);
    fixes.forEach((f) => console.log(`    • ${f}`));
  }

  if (!DRY_RUN) {
    writeFileSync(filePath, content, "utf8");
  }
  totalFixed++;
}

console.log(
  `\n${DRY_RUN ? "[DRY RUN] " : ""}Done — ${totalFixed} file(s) fixed, ${totalSkipped} already structured.`
);
