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
  /**
   * Awin merchant id (awinmid) when this programme is hosted by Awin. Set the
   * key but leave it empty until the advertiser approves the publisher; links
   * then continue to ship plain.
   */
  awinMid?: string;
  /**
   * Parameters the programme's own link generator adds next to the tracking
   * id. Copied verbatim so our links match the ones the network hands out.
   */
  extraParams?: Record<string, string>;
}

/**
 * Affiliate ids, filled in after joining each programme. Empty means the link
 * ships plain and untracked, which is the default here on purpose: no link is
 * ever tagged with someone else's id.
 *
 * eBay: Partner Network campaign id (campid). Others: whatever the network hands you.
 */
export const AFFILIATE_IDS: Record<string, string> = {
  ebay: "5339274648",
  stockx: "",
  goat: "",
  grailed: "",
  chrono24: "",
  poshmark: "",
  depop: "",
  vinted: "",
};

const enc = encodeURIComponent;

/**
 * Flipsole's Awin publisher id. Awin tracks through its own redirect rather
 * than a parameter on the brand's URL, so an Awin-hosted programme needs this
 * plus the advertiser's merchant id; the pair is what earns the commission.
 */
export const AWIN_AFFILIATE_ID = "3179503";

/** Awin tracking link for `merchantId` (the awinmid in the advertiser directory). */
export function awinLink(merchantId: string, destination: string): string {
  if (!AWIN_AFFILIATE_ID || !merchantId) return destination;
  const params = new URLSearchParams({
    awinmid: merchantId,
    awinaffid: AWIN_AFFILIATE_ID,
    ued: destination,
  });
  return `https://www.awin1.com/cread.php?${params.toString()}`;
}

export const LISTING_TARGETS: ListingTarget[] = [
  {
    name: "eBay",
    slug: "ebay",
    categories: ["sneakers", "watches", "clothing"],
    affiliateParam: "campid",
    extraParams: {
      mkcid: "1",
      mkrid: "711-53200-19255-0",
      siteid: "0",
      toolid: "10001",
      mkevt: "1",
    },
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
    affiliateParam: "",
    awinMid: "128225",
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
  if (target.awinMid !== undefined) return awinLink(target.awinMid, url.toString());
  const id = AFFILIATE_IDS[target.slug];
  if (id && target.affiliateParam) url.searchParams.set(target.affiliateParam, id);
  if (id && target.extraParams) {
    for (const [key, value] of Object.entries(target.extraParams)) {
      url.searchParams.set(key, value);
    }
  }
  return url.toString();
}
