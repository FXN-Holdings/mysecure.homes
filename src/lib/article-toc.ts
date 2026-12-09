export interface TocEntry {
  id: string;
  /** Heading text without tags. Still HTML: entities such as &amp; are kept. */
  html: string;
}

const plain = (html: string) =>
  html
    .replace(/<[^>]+>/g, "")
    .replace(/&nbsp;/g, " ")
    .replace(/\s+/g, " ")
    .trim();

/**
 * Splits an article after its first paragraph with text, so the table of contents can go there, and
 * gives every heading in the table an id. The posts are raw HTML, which rehype-slug does not see.
 * Uses the h2 headings, or h2 and h3 when there are fewer than two h2.
 */
export function splitForToc(html: string): { intro: string; rest: string; toc: TocEntry[] } {
  const h2Count = [...html.matchAll(/<h2\b[^>]*>([\s\S]*?)<\/h2>/g)].filter((m) => plain(m[1])).length;
  const heading =
    h2Count > 1 ? /<(h2)\b([^>]*)>([\s\S]*?)<\/\1>/g : /<(h[23])\b([^>]*)>([\s\S]*?)<\/\1>/g;

  const toc: TocEntry[] = [];
  const used = new Set<string>();
  const body = html.replace(heading, (whole, tag: string, attrs: string, inner: string) => {
    const text = plain(inner).replace(/^[-–]\s+/, "");
    if (!text) return whole;
    const own = attrs.match(/\sid="([^"]+)"/)?.[1];
    const base =
      own ??
      (text
        .toLowerCase()
        .replace(/&#?\w+;|['’]/g, "")
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-|-$/g, "") ||
        "section");
    let id = base;
    for (let n = 2; used.has(id); n++) id = `${base}-${n}`;
    used.add(id);
    toc.push({ id, html: text });
    return own ? whole : `<${tag} id="${id}"${attrs}>${inner}</${tag}>`;
  });

  const first = [...body.matchAll(/<p\b[^>]*>([\s\S]*?)<\/p>/g)].find((m) => plain(m[1]));
  const end = first ? first.index + first[0].length : 0;
  return { intro: body.slice(0, end), rest: body.slice(end), toc };
}
