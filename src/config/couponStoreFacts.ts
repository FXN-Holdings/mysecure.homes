/**
 * What a shopper needs to know before using a store's code or offer. Every line comes from the store's own pages as of
 * FACTS_CHECKED; change the date only after reading them again. Home Depot, Kohl's, Ace Hardware and Reolink's page about
 * coupons refuse automated reading, so their lines rest on the pages' text in search results: read those by hand. A store without facts here simply shows none.
 * Store names are those of `couponStores` in src/lib/coupon-rules.ts.
 */
export const FACTS_CHECKED = "January 2027";

const link = (href: string, text: string) =>
  `<a href="${href}" target="_blank" rel="noopener noreferrer">${text}</a>`;

/** Beside a store's codes: the limits of the codes. HTML. `codes` ties a line to codes that must still be listed. */
export const codeNotes: Record<string, { html: string; codes?: string[] }[]> = {
  Reolink: [
    {
      html: "Read as written, the names suggest $15 off $300 and $30 off $500. Reolink's text doesn't confirm the amounts, so look at the discount in your cart.",
      codes: ["IM15OFF300", "IM30OFF500"],
    },
    {
      html: `Reolink takes ${link("https://support.reolink.com/articles/360009816593-Using-a-Coupon-Code-When-Placing-an-Order-on-Reolink-Official-Website/", "one code per order, and not on items already on sale")}.`,
    },
  ],
  Newegg: [
    {
      html: "Each Newegg code works only for the product named beside it. The button opens that product.",
    },
  ],
  SwitchBot: [
    {
      html: "The code's name says 20, but the offer text we received says 15% off. Trust the total at checkout.",
      codes: ["SWITCHBOT20OFF"],
    },
    {
      html: `Orders under $99 ${link("https://us.switch-bot.com/pages/switchbot-shipping-policy", "pay $9.99 for shipping")}, so a small order can lose most of its discount.`,
    },
  ],
  "Kohl's": [
    {
      html: "The 30% codes are for payments with a Kohl's Card. HOME10 is for Kohl's Rewards members.",
      codes: ["HOME10", "DEC30", "NOV30"],
    },
    {
      html: `One order takes ${link("https://www.kohls.com/faq/article/94", "up to four coupons, but only one sitewide percent-off code")}. Dollar amounts come off first.`,
    },
    {
      html: "Kohl's leaves some electronics out of its coupons. Check that the code works on a doorbell or camera before you count on it.",
    },
  ],
};

export interface StoreRules {
  delivery?: string;
  returns?: string;
  prices?: string;
}

/** One row per store in the table of store rules. HTML. An empty cell says we could not confirm the rule. */
export const storeRules: Record<string, StoreRules> = {
  Reolink: {
    delivery: link(
      "https://reolink.com/us/shipping-and-delivery/",
      "Free, except to Alaska and Hawaii",
    ),
    returns: `${link("https://reolink.com/us/warranty-and-return/", "30 days from delivery")}. You pay return shipping unless the product is faulty.`,
  },
  SwitchBot: {
    delivery: link(
      "https://us.switch-bot.com/pages/switchbot-shipping-policy",
      "Free over $99, otherwise $9.99",
    ),
    returns: `${link("https://us.switch-bot.com/policies/refund-policy", "30 days from shipping")}. You pay return shipping unless the product is faulty.`,
  },
  Target: {
    returns: `${link("https://www.target.com/help/articles/returns-exchanges/returns", "30 days for electronics")}, and 30 more when you pay with a Target Circle Card.`,
    prices: `${link("https://www.target.com/help/article/000062256", "Doesn't match other stores")}. Matches its own lower price within 14 days.`,
  },
  "Home Depot": {
    prices: `${link("https://www.homedepot.com/c/price-match-and-price-check", "Matches other stores")} on identical items in stock, but not marketplace sellers on sites such as Amazon or eBay.`,
  },
  "Ace Hardware": {
    delivery: "Free for Ace Rewards members on qualifying orders of $50 or more.",
    returns: `${link("https://www.acehardware.com/customer-service", "30 days for most items")}, unused, in the original packaging and with the receipt.`,
  },
};

/** General questions, true whatever codes are listed today. */
export const couponQuestions: [string, string][] = [
  [
    "Do you test these codes?",
    "No. We list what the stores and their coupon partner publish, with the end date they give. We don't place orders to try a code, so the store's checkout has the last word.",
  ],
  [
    "Why does a code say “No end date given”?",
    "The store didn't tell us when it stops. It may run for months or end tomorrow. Try it before you plan a purchase around it.",
  ],
  [
    "Can I use a store's code on Amazon, Walmart or eBay?",
    "No. A code works only at the store that issued it. A Reolink code, for example, is for Reolink's own website, even though other shops sell the same cameras.",
  ],
  [
    "Can I use two codes on one order?",
    "It depends on the store. Reolink takes one per order. Kohl's allows several, but only one sitewide percent-off code. If a store takes only one, try each and keep the one with the lowest total.",
  ],
  [
    "Does a code cover a camera's monthly plan?",
    "Don't count on it. Store codes are usually for products, while video storage and alarm monitoring are billed by the brand. Add a year of the plan to the price before you compare two cameras.",
  ],
  [
    "What happens to the discount if I return something?",
    "Stores normally refund what you paid, not the price before the discount. If the return takes your order below the amount a code needs, ask the store how it works out the refund.",
  ],
];
