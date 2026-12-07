import { FEES } from "./fees";
import { guideFor } from "./listingKit";
import { netPayout, profitOf, type Category } from "./lots";

/**
 * A marketplace Flipsole can point you at in both directions: the screen where
 * you create a listing, and its own search results for something you are
 * hunting. Every search URL below was opened in a browser and returned that
 * marketplace's results for the query — these are link-outs, not an API.
 */
export interface ShopGuide {
  slug: string;
  name: string;
  /** That marketplace's own search results for `query`. */
  search: (query: string) => string;
  /** What a buyer pays on top of the listing price, in words — no invented rates. */
  buyerNote: string;
}

const enc = (value: string) => encodeURIComponent(value.trim().replace(/\s+/g, " "));

export const SHOP_GUIDES: ShopGuide[] = [
  {
    slug: "ebay",
    name: "eBay",
    search: (q) => `https://www.ebay.com/sch/i.html?_nkw=${enc(q)}`,
    buyerNote: "Shipping and sales tax added; no buyer premium.",
  },
  {
    slug: "stockx",
    name: "StockX",
    search: (q) => `https://stockx.com/search?s=${enc(q)}`,
    buyerNote: "Processing fee, shipping and tax added at checkout.",
  },
  {
    slug: "goat",
    name: "GOAT",
    search: (q) => `https://www.goat.com/search?query=${enc(q)}`,
    buyerNote: "Shipping and tax added at checkout; used pairs are separate listings.",
  },
  {
    slug: "grailed",
    name: "Grailed",
    search: (q) => `https://www.grailed.com/shop?query=${enc(q)}`,
    buyerNote: "Buyer fee and shipping appear at checkout.",
  },
  {
    slug: "chrono24",
    name: "Chrono24",
    search: (q) => `https://www.chrono24.com/search/index.htm?query=${enc(q)}`,
    buyerNote: "Insured shipping and any escrow cost added.",
  },
  {
    slug: "poshmark",
    name: "Poshmark",
    search: (q) => `https://poshmark.com/search?query=${enc(q)}`,
    buyerNote: "One flat shipping rate plus tax; no percentage on top.",
  },
  {
    slug: "depop",
    name: "Depop",
    search: (q) => `https://www.depop.com/search/?q=${enc(q)}`,
    buyerNote: "Buyer protection fee and shipping added at checkout.",
  },
  {
    slug: "vinted",
    name: "Vinted",
    search: (q) => `https://www.vinted.com/catalog?search_text=${enc(q)}`,
    buyerNote: "Buyer protection fee added on top of the item and shipping.",
  },
];

/** One marketplace's outcome for a sale at a given price, sorted by what you keep. */
export interface SellRow {
  slug: string;
  name: string;
  /** What this platform actually stocks — the filter that makes the table useful. */
  category: Category;
  /**
   * eBay sells sneakers, watches and clothing alike, so a category filter must
   * not hide it. The single `category` on a fee page is a preset for its
   * calculator, not a statement about what the marketplace stocks.
   */
  universal: boolean;
  fee: number;
  feeAmount: number;
  net: number;
  profit: number;
  roi: number;
  sellUrl: string;
}

export function sellRows(price: number, cost: number, ship: number): SellRow[] {
  return FEES.map((market) => {
    const profit = profitOf(price, cost, market.fee, ship);
    return {
      slug: market.slug,
      name: market.name,
      category: market.category,
      universal: market.slug === "ebay",
      fee: market.fee,
      feeAmount: (price * market.fee) / 100,
      net: netPayout(price, market.fee, ship),
      profit,
      roi: cost > 0 ? profit / cost : 0,
      sellUrl: guideFor(market.slug).sellUrl,
    };
  }).sort((a, b) => b.net - a.net);
}

/** The item query as a marketplace's own search URL, or "" until something is typed. */
export function searchUrlFor(slug: string, query: string): string {
  if (!query.trim()) return "";
  return SHOP_GUIDES.find((guide) => guide.slug === slug)?.search(query) ?? "";
}
