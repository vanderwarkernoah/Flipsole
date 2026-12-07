import type { Category, Lot } from "./lots";

export interface ListingTarget {
  name: string;
  /** Keys AFFILIATE_IDS, so each programme can be switched on separately. */
  slug: string;
  categories: Category[];
  /** Search URL for a text query, before any affiliate parameter. */
  search: (query: string) => string;
  /** Query parameter the programme uses to carry a tracking id. */
  affiliateParam: string;
}

/**
 * Affiliate ids, filled in after joining each programme. Empty means the link
 * ships plain and untracked, which is the default here on purpose: no link is
 * ever tagged with someone else's id.
 *
 * eBay: Partner Network campaign id (campid).
 * Chrono24: Awin goal id. Others: whatever the network hands you.
 */
export const AFFILIATE_IDS: Record<string, string> = {
  ebay: "",
  stockx: "",
  goat: "",
  grailed: "",
  chrono24: "",
  poshmark: "",
  depop: "",
  vinted: "",
};

const enc = encodeURIComponent;

export const LISTING_TARGETS: ListingTarget[] = [
  {
    name: "eBay",
    slug: "ebay",
    categories: ["sneakers", "watches", "clothing"],
    affiliateParam: "campid",
    search: (q) => `https://www.ebay.com/sch/i.html?_nkw=${enc(q)}`,
  },
  {
    name: "StockX",
    slug: "stockx",
    categories: ["sneakers"],
    affiliateParam: "ref",
    search: (q) => `https://stockx.com/search?s=${enc(q)}`,
  },
  {
    name: "GOAT",
    slug: "goat",
    categories: ["sneakers"],
    affiliateParam: "ref",
    search: (q) => `https://www.goat.com/search?query=${enc(q)}`,
  },
  {
    name: "Grailed",
    slug: "grailed",
    categories: ["sneakers", "clothing"],
    affiliateParam: "ref",
    search: (q) => `https://www.grailed.com/shop?query=${enc(q)}`,
  },
  {
    name: "Chrono24",
    slug: "chrono24",
    categories: ["watches"],
    affiliateParam: "goalId",
    search: (q) => `https://www.chrono24.com/search/index.htm?query=${enc(q)}`,
  },
  {
    name: "Poshmark",
    slug: "poshmark",
    categories: ["clothing", "sneakers"],
    affiliateParam: "ref",
    search: (q) => `https://poshmark.com/search?query=${enc(q)}`,
  },
  {
    name: "Depop",
    slug: "depop",
    categories: ["clothing", "sneakers"],
    affiliateParam: "ref",
    search: (q) => `https://www.depop.com/search/?q=${enc(q)}`,
  },
  {
    name: "Vinted",
    slug: "vinted",
    categories: ["clothing", "sneakers"],
    affiliateParam: "ref",
    search: (q) => `https://www.vinted.com/catalog?search_text=${enc(q)}`,
  },
];

export function listingTargetsFor(category: Category): ListingTarget[] {
  return LISTING_TARGETS.filter((target) => target.categories.includes(category));
}

/** The search a seller would run for this item, e.g. "Tudor Black Bay 58 Navy dial". */
export function listingQuery(lot: Lot): string {
  return [lot.brand, lot.model, lot.colorway].filter(Boolean).join(" ");
}

export function listingUrl(target: ListingTarget, lot: Lot): string {
  const url = new URL(target.search(listingQuery(lot)));
  const id = AFFILIATE_IDS[target.slug];
  if (id) url.searchParams.set(target.affiliateParam, id);
  return url.toString();
}
