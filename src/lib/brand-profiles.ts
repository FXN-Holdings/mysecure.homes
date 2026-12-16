/**
 * Researched brand profiles (src/data/brands/<slug>.json): background, support contacts, manuals and FAQs.
 * Every fact comes from the page named in `source` / `sources`; check them with scripts/check-brand-profiles.mjs.
 * All parts but the first few are optional: a page leaves out what a brand has no confirmed facts for.
 */
export interface BrandFact {
  label: string;
  value: string;
  source?: string;
}

export interface BrandContact {
  type:
    | "phone"
    | "email"
    | "chat"
    | "form"
    | "help"
    | "address"
    | "hours"
    | "community"
    | "marketplace";
  label: string;
  value: string;
  url?: string;
  note?: string;
  source?: string;
}

export interface BrandManual {
  title: string;
  url: string;
  kind: "pdf" | "page" | "video";
  /** Slug of the product in our catalogue the manual is for, when there is one. */
  product?: string;
  note?: string;
}

export interface BrandProfile {
  slug: string;
  /** Date the facts were last checked, YYYY-MM-DD. */
  checked: string;
  /** "marketplace": no website of its own was found; "closed": the maker or its service has shut down. */
  status: "official" | "marketplace" | "closed";
  intro: string;
  aboutTitle: string;
  about: string[];
  facts: BrandFact[];
  milestones?: { year: string; text: string; source?: string }[];
  /** Buying notes for a brand with no entry in brand-copy.json. */
  notes?: string[];
  notesTitle?: string;
  caution?: { title: string; text: string; url?: string };
  contactTitle: string;
  contactIntro?: string;
  contacts: BrandContact[];
  warranty?: { text: string; url?: string };
  manualsTitle?: string;
  manuals: BrandManual[];
  faqs: { q: string; a: string }[];
  sources: { title: string; url: string }[];
}

const files = import.meta.glob<{ default: BrandProfile }>("../data/brands/*.json", { eager: true });

const profiles = new Map(
  Object.values(files).map(({ default: profile }) => [profile.slug, profile] as const),
);

export const brandProfile = (slug: string): BrandProfile | null => profiles.get(slug) ?? null;
