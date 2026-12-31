import { categories, categorySlugs } from "./categories";
import { productCategories } from "./productCategories";

export const siteConfig = {
  name: "MySecure.Homes",
  tagline: "Smart home security, explained",
  title: "MySecure.Homes — Smart Home Security Guides & Reviews",
  description:
    "Expert guides and reviews for smart home security systems, cameras, smart locks, doorbells, and sensors.",
  footerDescription:
    "helps you choose the right smart security for your home. Read plain-English guides to cameras, video doorbells, smart locks, sensors and alarms, then compare products and prices from stores like Amazon, Walmart and eBay in one place.",
  siteUrl: "https://mysecure.homes",
  authorName: "Kritin Curtis",
  email: "editorial@mysecure.homes",
  language: "en",
  locale: "en_US",
  socialImage: "/og-image.png?v=2",
  newsletter: {
    action: "",
    method: "post",
    emailFieldName: "email",
    eyebrow: "Security Briefing",
    title: "Stay ahead of home security threats.",
    description:
      "Smart home security tips, product reviews, and buying guides — delivered to your inbox.",
    buttonLabel: "Subscribe",
    note: "Free. No spam. Unsubscribe any time.",
  },
  // Put the profile link in `href`. While it is empty, the footer icon shares the site instead.
  socials: [
    { label: "Facebook", href: "https://www.facebook.com/1mysecurehomes/", icon: "/icons/facebook.svg" },
    { label: "X", href: "https://x.com/mysecurehomes", icon: "/icons/x.svg" },
    { label: "WhatsApp", href: "", icon: "/icons/whatsapp.svg" },
    { label: "Instagram", href: "", icon: "/icons/instagram.svg" },
    { label: "RSS", href: "/rss.xml", icon: "/icons/rss.svg" },
  ],
};

const mainCategories = [
  "Doorbell Cameras",
  "Home Automation",
  "Smart Home Technology",
  "Home Security Systems",
  "Smart Locks & Entry",
  "Indoor Security",
] as const;

const footerLabelOverrides: Partial<Record<string, string>> = {
  "Smart Home Technology": "Smart Home",
  "Home Security Systems": "Home Security",
  "Smart Locks & Entry": "Locks & Entry",
};

export const featuredArticleNavigation = mainCategories.map((category) => ({
  label: footerLabelOverrides[category] ?? category,
  href: `/article-category/${categorySlugs[category]}`,
}));

export const articleNavigation = categories.map((category) => ({
  label: category,
  href: `/article-category/${categorySlugs[category]}`,
}));

const productFooterLabelOverrides: Record<string, string> = {
  "Smart Plugs and Outlets": "Plugs & Outlets",
  "Home Security Systems": "Security Systems",
  "Smart Locks and Entry": "Smart Locks",
  "Smart Home Technology": "Home Technology",
};

export const productNavigation = productCategories
  .filter((cat) => cat.parentSlug === null)
  .map((cat) => ({
    label: productFooterLabelOverrides[cat.title] ?? cat.title,
    href: `/categories/${cat.slug}`,
  }));

export const navigation = [...articleNavigation, ...productNavigation];
