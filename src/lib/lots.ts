export type LotStatus = "stock" | "listed" | "sold";

export type Category = "sneakers" | "watches" | "clothing";

export interface CategoryMeta {
  key: Category;
  /** Plural label used in filters and chips. */
  label: string;
  sizeLabel: string;
  sizePlaceholder: string;
  detailLabel: string;
  detailPlaceholder: string;
  brands: string[];
}

export const CATEGORIES: CategoryMeta[] = [
  {
    key: "sneakers",
    label: "Sneakers",
    sizeLabel: "Size (US)",
    sizePlaceholder: "10.5",
    detailLabel: "Colourway",
    detailPlaceholder: "Panda",
    brands: ["Nike", "Jordan", "Adidas", "New Balance", "Asics", "Yeezy", "Salomon", "Puma"],
  },
  {
    key: "watches",
    label: "Watches",
    sizeLabel: "Case (mm)",
    sizePlaceholder: "40",
    detailLabel: "Dial",
    detailPlaceholder: "Black",
    brands: [
      "Rolex",
      "Omega",
      "Cartier",
      "Tudor",
      "Seiko",
      "Grand Seiko",
      "TAG Heuer",
      "Breitling",
      "IWC",
      "Patek Philippe",
      "Audemars Piguet",
    ],
  },
  {
    key: "clothing",
    label: "Clothing",
    sizeLabel: "Size",
    sizePlaceholder: "M",
    detailLabel: "Colour",
    detailPlaceholder: "Washed black",
    brands: [
      "Supreme",
      "Stüssy",
      "Stone Island",
      "Carhartt WIP",
      "Arc'teryx",
      "Palace",
      "BAPE",
      "Comme des Garçons",
      "The North Face",
      "Nike",
    ],
  },
];

export const CATEGORY_LABEL: Record<Category, string> = {
  sneakers: "Sneakers",
  watches: "Watches",
  clothing: "Clothing",
};

export function categoryMeta(category: Category): CategoryMeta {
  return CATEGORIES.find((c) => c.key === category) ?? CATEGORIES[0];
}

export interface Lot {
  id: string;
  category: Category;
  brand: string;
  model: string;
  /** Colourway for sneakers, dial for watches, colour for clothing. */
  colorway: string;
  /** US size, case size in mm, or letter size. */
  size: string;
  condition: string;
  /** What you paid for the item. */
  purchasePrice: number;
  purchaseDate: string;
  marketplace: string;
  /** Marketplace commission, as a percentage of the sale price. */
  feePct: number;
  /** Shipping you pay to get the item to the buyer. */
  shipCost: number;
  askPrice: number;
  status: LotStatus;
  soldPrice?: number;
  soldDate?: string;
  notes: string;
}

export interface Summary {
  openCount: number;
  capital: number;
  expected: number;
  realized: number;
  soldCount: number;
  avgRoi: number;
}

export const MARKETS: { name: string; fee: number }[] = [
  { name: "StockX", fee: 9 },
  { name: "GOAT", fee: 9.5 },
  { name: "eBay", fee: 13.25 },
  { name: "Grailed", fee: 9 },
  { name: "Chrono24", fee: 6.5 },
  { name: "Facebook Marketplace", fee: 0 },
  { name: "Local / cash", fee: 0 },
];

export const CONDITIONS = ["Deadstock", "VNDS", "Used — good", "Used — fair"];

export const STATUS_LABEL: Record<LotStatus, string> = {
  stock: "In stock",
  listed: "Listed",
  sold: "Sold",
};

export function todayISO(): string {
  const d = new Date();
  const local = new Date(d.getTime() - d.getTimezoneOffset() * 60_000);
  return local.toISOString().slice(0, 10);
}

export function blankLot(category: Category = "sneakers"): Lot {
  return {
    id: crypto.randomUUID(),
    category,
    brand: "",
    model: "",
    colorway: "",
    size: "",
    condition: "Deadstock",
    purchasePrice: 0,
    purchaseDate: todayISO(),
    marketplace: "StockX",
    feePct: 9,
    shipCost: 0,
    askPrice: 0,
    status: "stock",
    notes: "",
  };
}

/** What lands in your account after commission and shipping. */
export function netPayout(salePrice: number, feePct: number, shipCost: number): number {
  const fee = salePrice * (feePct / 100);
  return salePrice - fee - shipCost;
}

export function profitOf(salePrice: number, cost: number, feePct: number, shipCost: number): number {
  return netPayout(salePrice, feePct, shipCost) - cost;
}

/** Sale price the lot is judged on: the sold price for sold items, else the ask. */
export function lotSalePrice(lot: Lot): number {
  return lot.status === "sold" && lot.soldPrice != null ? lot.soldPrice : lot.askPrice;
}

export function lotProfit(lot: Lot): number {
  return profitOf(lotSalePrice(lot), lot.purchasePrice, lot.feePct, lot.shipCost);
}

export function lotRoi(lot: Lot): number {
  return lot.purchasePrice > 0 ? lotProfit(lot) / lot.purchasePrice : 0;
}

/** The sale price at which you make exactly zero. */
export function breakEven(cost: number, feePct: number, shipCost: number): number {
  const keep = 1 - feePct / 100;
  return keep > 0 ? (cost + shipCost) / keep : Number.POSITIVE_INFINITY;
}

export function summarize(lots: Lot[]): Summary {
  let openCount = 0;
  let capital = 0;
  let expected = 0;
  let realized = 0;
  let soldCount = 0;
  let soldCost = 0;

  for (const lot of lots) {
    if (lot.status === "sold") {
      soldCount += 1;
      soldCost += lot.purchasePrice;
      realized += profitOf(lot.soldPrice ?? 0, lot.purchasePrice, lot.feePct, lot.shipCost);
    } else {
      openCount += 1;
      capital += lot.purchasePrice;
      expected += profitOf(lot.askPrice, lot.purchasePrice, lot.feePct, lot.shipCost);
    }
  }

  return {
    openCount,
    capital,
    expected,
    realized,
    soldCount,
    avgRoi: soldCost > 0 ? realized / soldCost : 0,
  };
}

const whole = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  minimumFractionDigits: 0,
  maximumFractionDigits: 0,
});

const cents = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

/** Dollars with cents only when they matter: $220, but $77.40. */
export function money(n: number): string {
  if (!Number.isFinite(n)) return "—";
  const rounded = Math.round(n * 100) / 100;
  return Math.abs(rounded % 1) < 0.005 ? whole.format(rounded) : cents.format(rounded);
}

export function signedMoney(n: number): string {
  if (!Number.isFinite(n)) return "—";
  return (n > 0 ? "+" : "") + money(n);
}

export function pct(n: number): string {
  if (!Number.isFinite(n)) return "—";
  return `${Math.round(n * 100)}%`;
}
