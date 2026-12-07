import type { FeeMarket } from "./fees";
import { SITE_URL } from "./site";

export interface PageMeta {
  title: string;
  description: string;
}

/**
 * Every route's title and description lives here so the prerendered HTML, the
 * runtime tab title and the sitemap cannot drift apart. Titles are written in
 * the words people search with — "resale ledger", "reselling calculator",
 * "<marketplace> fee calculator" — rather than slogan copy.
 */
export const PAGE_META = {
  home: {
    title: "Flipsole — resale ledger and resale tracker for sneakers, watches and clothing",
    description:
      "Flipsole is a resale ledger for sneakers, watches and clothing: track what you paid, the marketplace fee and shipping, then see the profit you keep before you list. Free, no account, your inventory stays in your browser.",
  },
  fees: {
    title: "Resale fee calculator — eBay, StockX, GOAT, Depop, Chrono24 | Flipsole",
    description:
      "A free reselling calculator for every marketplace: enter cost, sale price and shipping to see the fee taken and the profit you keep on eBay, StockX, GOAT, Grailed, Chrono24, Poshmark, Depop and Vinted.",
  },
  compare: {
    title: "Where to sell it, where to buy it — 8 resale marketplaces compared | Flipsole",
    description:
      "Enter a price once and see what you keep on eBay, StockX, GOAT, Grailed, Chrono24, Poshmark, Depop and Vinted — then turn it around and search all eight for something to buy. Free, no account.",
  },
  privacy: {
    title: "Privacy — Flipsole",
    description:
      "What Flipsole stores in your browser, what leaves your device, and what it never does with your data.",
  },
  terms: {
    title: "Terms — Flipsole",
    description:
      "The terms for using Flipsole: estimates, no warranty, and what the fee and profit figures do and do not mean.",
  },
  disclosure: {
    title: "Affiliate disclosure — Flipsole",
    description:
      "Flipsole earns a commission on some marketplace links. Here is exactly which ones, and what it does not affect.",
  },
  launch: {
    title: "Launch checklist — Flipsole",
    description: "The pre-launch steps as buttons: deploy, domain, analytics, affiliate programmes.",
  },
} satisfies Record<string, PageMeta>;

/** A marketplace calculator's page, derived from the same data the page renders. */
export function feeMeta(market: FeeMarket): PageMeta {
  return {
    title: `${market.name} fee calculator — what you keep after fees | Flipsole`,
    description: market.blurb,
  };
}

export function canonicalFor(path: string): string {
  return `${SITE_URL}${path === "/" ? "/" : path}`;
}
