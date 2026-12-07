import { FEES } from "./fees";
import { categoryMeta, type Lot } from "./lots";

export interface ListingGuide {
  slug: string;
  name: string;
  /**
   * Where that platform's own create-listing screen starts. Flipsole cannot
   * post on your behalf — each one needs your signed-in seller account — so the
   * kit fills the form's fields and the click lands on the real form.
   */
  sellUrl: string;
  /** Characters the title field accepts. 0 when the platform has no typed title. */
  titleLimit: number;
  steps: string[];
}

export const LISTING_GUIDES: ListingGuide[] = [
  {
    slug: "ebay",
    name: "eBay",
    sellUrl: "https://www.ebay.com/sl/prelist/suggest",
    titleLimit: 80,
    steps: [
      "List in the category you sold in before — the category decides the final value fee.",
      "Put brand, model, size and colourway in the item specifics, not only in the title.",
      "Use 6–12 photos on a plain background; the first one is the thumbnail buyers click.",
      "Set shipping to what the label will actually cost you.",
    ],
  },
  {
    slug: "stockx",
    name: "StockX",
    sellUrl: "https://stockx.com/sell",
    titleLimit: 0,
    steps: [
      "Search the catalogue by style code from the box label, then pick your size.",
      "Match the condition to the item — used pairs are listed through Listings, not a classic ask.",
      "The payout preview already has the transaction fee taken out; compare it with the ledger.",
      "Only list what you can get to StockX within two business days.",
    ],
  },
  {
    slug: "goat",
    name: "GOAT",
    sellUrl: "https://www.goat.com/sell",
    titleLimit: 0,
    steps: [
      "Find the SKU on the box or inside the shoe, then select the size you hold.",
      "New, used and new-with-defects are separate listing types — pick the honest one.",
      "A used listing needs photos of every flaw; a hidden one comes back as a return.",
      "Price against the lowest ask, then check the payout GOAT shows.",
    ],
  },
  {
    slug: "grailed",
    name: "Grailed",
    sellUrl: "https://www.grailed.com/sell",
    titleLimit: 80,
    steps: [
      "Pick the designer from the list rather than typing it — it drives search on Grailed.",
      "Photograph tags, flaws and measurements; archive buyers ask for all three.",
      "Leave room to accept 10–15% off, because offers are the norm.",
      "State shipping cost and handling time in the description.",
    ],
  },
  {
    slug: "chrono24",
    name: "Chrono24",
    sellUrl: "https://www.chrono24.com/sell-your-watch/index.htm",
    titleLimit: 80,
    steps: [
      "Add the reference number, year and whether box and papers are included.",
      "Photograph the case, dial, clasp and any marks on the bracelet.",
      "Insured shipping with signature is the norm on watches — price it in.",
      "Use the rate your seller account actually pays, not the preset.",
    ],
  },
  {
    slug: "poshmark",
    name: "Poshmark",
    sellUrl: "https://poshmark.com/create-listing",
    titleLimit: 80,
    steps: [
      "Pick brand, size and category from Poshmark's own lists so the item is filterable.",
      "Say the condition plainly — NWT, like new, good, fair.",
      "Flat 20% comes off the sale; check the ledger before pricing anything cheap.",
      "Bundles are the way to make low-value stock worth a label.",
    ],
  },
  {
    slug: "depop",
    name: "Depop",
    sellUrl: "https://www.depop.com/products/create/",
    titleLimit: 0,
    steps: [
      "Depop has no title field — the description is the listing, so make the first line count.",
      "Add up to four photos and a video; style shots outperform flat lays here.",
      "Hashtags are in the description already; keep them under five.",
      "Price with 10% of negotiating room, because offers are expected.",
    ],
  },
  {
    slug: "vinted",
    name: "Vinted",
    sellUrl: "https://www.vinted.com/items/new",
    titleLimit: 80,
    steps: [
      "Pick the brand and size from Vinted's catalogue so the item is searchable.",
      "Condition options are specific — very good and good mean different things.",
      "The seller fee is usually zero; you still pay packaging and any label you cover.",
      "Cheap items that lose money after a 20% fee can still work here.",
    ],
  },
];

export function guideFor(slug: string): ListingGuide {
  return LISTING_GUIDES.find((guide) => guide.slug === slug) ?? LISTING_GUIDES[0];
}

/** The calculator's preset rate for that marketplace, used when marking listed. */
export function feeFor(slug: string): number {
  return FEES.find((market) => market.slug === slug)?.fee ?? 0;
}

const CONDITION_MAP: Record<string, Record<string, string>> = {
  stockx: { Deadstock: "New", VNDS: "Used", "Used — good": "Used", "Used — fair": "Used" },
  goat: { Deadstock: "New", VNDS: "Used", "Used — good": "Used", "Used — fair": "Used" },
  grailed: { Deadstock: "New", VNDS: "Gently used", "Used — good": "Used", "Used — fair": "Used" },
  chrono24: { Deadstock: "Unworn", VNDS: "Very good", "Used — good": "Good", "Used — fair": "Fair" },
  poshmark: { Deadstock: "NWT", VNDS: "Like new", "Used — good": "Good", "Used — fair": "Fair" },
  depop: {
    Deadstock: "New",
    VNDS: "Used - Excellent",
    "Used — good": "Used - Good",
    "Used — fair": "Used - Fair",
  },
  vinted: {
    Deadstock: "New with tags",
    VNDS: "Very good",
    "Used — good": "Good",
    "Used — fair": "Satisfactory",
  },
  ebay: { VNDS: "Pre-owned", "Used — good": "Pre-owned", "Used — fair": "Pre-owned" },
};

/** The condition label to select on that platform for this item. */
export function conditionFor(guide: ListingGuide, lot: Lot): string {
  if (guide.slug === "ebay" && lot.condition === "Deadstock") {
    return lot.category === "clothing" ? "New with tags" : "New with box";
  }
  return CONDITION_MAP[guide.slug]?.[lot.condition] ?? lot.condition ?? "Used";
}

/**
 * A title trimmed to the platform's limit on a word boundary: eBay rejects
 * anything over 80 characters, and a cut mid-word reads like spam.
 */
export function listingTitle(lot: Lot, limit: number): string {
  const parts = [lot.brand, lot.model, lot.colorway].map((part) => part.trim()).filter(Boolean);
  const size = lot.size.trim();
  if (size) parts.push(lot.category === "watches" ? `${size}mm` : `Size ${size}`);
  const title = parts.join(" ");
  if (!limit || title.length <= limit) return title;
  const cut = title.slice(0, limit);
  const space = cut.lastIndexOf(" ");
  return (space > limit * 0.5 ? cut.slice(0, space) : cut).trim();
}

/** The description to paste into that platform's listing form. */
export function listingDescription(lot: Lot, guide: ListingGuide): string {
  const meta = categoryMeta(lot.category);
  const heading = [lot.brand, lot.model].filter(Boolean).join(" ").trim();
  const size = lot.size.trim();
  const lines: string[] = [];

  lines.push(lot.colorway.trim() ? `${heading} — ${lot.colorway.trim()}` : heading);
  lines.push("");
  lines.push(`Condition: ${conditionFor(guide, lot)}`);
  if (size) lines.push(`${meta.sizeLabel}: ${lot.category === "watches" ? `${size}mm` : size}`);
  if (lot.notes.trim()) {
    lines.push("");
    lines.push(lot.notes.trim());
  }
  lines.push("");
  lines.push("Ships within one business day, tracked and packed with care.");

  // Depop has no title field and indexes hashtags in the description.
  if (guide.slug === "depop") {
    const tags = `${lot.brand} ${lot.model} ${meta.label}`
      .toLowerCase()
      .replace(/[^a-z0-9\s]/g, " ")
      .split(/\s+/)
      .filter((word) => word.length > 2);
    const unique = [...new Set(tags)].slice(0, 4).map((word) => `#${word}`);
    if (unique.length) lines.push("", unique.join(" "));
  }

  return lines.join("\n");
}
