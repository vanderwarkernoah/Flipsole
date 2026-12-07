import {
  CATEGORIES,
  lotProfit,
  lotSalePrice,
  money,
  pct,
  profitOf,
  todayISO,
  type Category,
  type Lot,
} from "./lots";

const DAY = 86_400_000;

/** Days from purchase to sale, or to today for anything still open. */
export function daysHeld(lot: Lot, now = new Date()): number {
  const start = Date.parse(lot.purchaseDate || todayISO());
  const end = lot.soldDate ? Date.parse(lot.soldDate) : now.getTime();
  if (!Number.isFinite(start) || !Number.isFinite(end)) return 0;
  return Math.max(0, Math.floor((end - start) / DAY));
}

/** Open stock that has sat unsold for at least `minDays`. */
export function deadStock(lots: Lot[], minDays = 60): Lot[] {
  return lots
    .filter((lot) => lot.status !== "sold" && daysHeld(lot) >= minDays)
    .sort((a, b) => daysHeld(b) - daysHeld(a));
}

export function capitalOf(lots: Lot[]): number {
  return lots.reduce((sum, lot) => sum + lot.purchasePrice, 0);
}

export interface CategoryRow {
  category: Category;
  label: string;
  open: number;
  capital: number;
  expected: number;
  sold: number;
  realized: number;
  roi: number;
}

export function categoryBreakdown(lots: Lot[]): CategoryRow[] {
  return CATEGORIES.map(({ key, label }) => {
    const mine = lots.filter((lot) => lot.category === key);
    let open = 0;
    let capital = 0;
    let expected = 0;
    let sold = 0;
    let realized = 0;
    let basis = 0;

    for (const lot of mine) {
      if (lot.status === "sold") {
        sold += 1;
        basis += lot.purchasePrice;
        realized += profitOf(lot.soldPrice ?? 0, lot.purchasePrice, lot.feePct, lot.shipCost);
      } else {
        open += 1;
        capital += lot.purchasePrice;
        expected += profitOf(lot.askPrice, lot.purchasePrice, lot.feePct, lot.shipCost);
      }
    }

    return {
      category: key,
      label,
      open,
      capital,
      expected,
      sold,
      realized,
      roi: basis > 0 ? realized / basis : 0,
    };
  });
}

export interface TaxYear {
  year: number;
  count: number;
  proceeds: number;
  fees: number;
  shipping: number;
  basis: number;
  profit: number;
}

/** Sold lots for one calendar year, in the shape a Schedule C line wants. */
export function taxYear(lots: Lot[], year: number): TaxYear {
  const mine = lots.filter(
    (lot) => lot.status === "sold" && (lot.soldDate ?? "").startsWith(String(year)),
  );
  let proceeds = 0;
  let fees = 0;
  let shipping = 0;
  let basis = 0;

  for (const lot of mine) {
    const sale = lot.soldPrice ?? 0;
    proceeds += sale;
    fees += (sale * lot.feePct) / 100;
    shipping += lot.shipCost;
    basis += lot.purchasePrice;
  }

  return {
    year,
    count: mine.length,
    proceeds,
    fees,
    shipping,
    basis,
    profit: proceeds - fees - shipping - basis,
  };
}

export function soldYears(lots: Lot[]): number[] {
  const years = new Set<number>();
  for (const lot of lots) {
    if (lot.status === "sold" && lot.soldDate) {
      const year = Number(lot.soldDate.slice(0, 4));
      if (Number.isFinite(year)) years.add(year);
    }
  }
  return [...years].sort((a, b) => b - a);
}

/* ---------- CSV ---------- */

function cell(value: string | number | undefined): string {
  const text = value == null ? "" : String(value);
  return /[",\r\n]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text;
}

function toCsv(rows: (string | number | undefined)[][]): string {
  return rows.map((row) => row.map(cell).join(",")).join("\r\n");
}

const detailLabel: Record<Category, string> = {
  sneakers: "Colourway",
  watches: "Dial",
  clothing: "Colour",
};

export function inventoryCsv(lots: Lot[]): string {
  const rows: (string | number | undefined)[][] = [
    [
      "Category",
      "Brand",
      "Model",
      detailLabel.sneakers,
      "Size",
      "Condition",
      "Cost",
      "Bought",
      "Marketplace",
      "Fee %",
      "Shipping",
      "Ask",
      "Sale price",
      "Sold on",
      "Status",
      "Days held",
      "Profit",
      "ROI",
      "Notes",
    ],
  ];

  for (const lot of lots) {
    rows.push([
      lot.category,
      lot.brand,
      lot.model,
      lot.colorway,
      lot.size,
      lot.condition,
      lot.purchasePrice,
      lot.purchaseDate,
      lot.marketplace,
      lot.feePct,
      lot.shipCost,
      lot.askPrice,
      lotSalePrice(lot),
      lot.soldDate ?? "",
      lot.status,
      daysHeld(lot),
      Math.round(lotProfit(lot) * 100) / 100,
      Math.round((lot.purchasePrice > 0 ? lotProfit(lot) / lot.purchasePrice : 0) * 1000) / 1000,
      lot.notes,
    ]);
  }

  return toCsv(rows);
}

export function taxCsv(lots: Lot[], year: number): string {
  const mine = lots.filter(
    (lot) => lot.status === "sold" && (lot.soldDate ?? "").startsWith(String(year)),
  );
  const rows: (string | number | undefined)[][] = [
    [
      "Item",
      "Category",
      "Sold on",
      "Gross proceeds",
      "Marketplace fees",
      "Shipping",
      "Cost basis",
      "Net profit",
      "Marketplace",
    ],
  ];

  let proceeds = 0;
  let fees = 0;
  let shipping = 0;
  let basis = 0;

  for (const lot of mine) {
    const sale = lot.soldPrice ?? 0;
    const fee = (sale * lot.feePct) / 100;
    const profit = sale - fee - lot.shipCost - lot.purchasePrice;
    proceeds += sale;
    fees += fee;
    shipping += lot.shipCost;
    basis += lot.purchasePrice;
    rows.push([
      `${lot.brand} ${lot.model}`.trim(),
      lot.category,
      lot.soldDate ?? "",
      sale,
      Math.round(fee * 100) / 100,
      lot.shipCost,
      lot.purchasePrice,
      Math.round(profit * 100) / 100,
      lot.marketplace,
    ]);
  }

  rows.push([]);
  rows.push(["TOTAL", "", "", round2(proceeds), round2(fees), round2(shipping), round2(basis), round2(proceeds - fees - shipping - basis), ""]);
  return toCsv(rows);
}

function round2(n: number): number {
  return Math.round(n * 100) / 100;
}

export function downloadCsv(text: string, filename: string): void {
  const blob = new Blob([`\uFEFF${text}`], { type: "text/csv;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

/** A one-line summary for screen readers and the status text beside the buttons. */
export function reportLine(lots: Lot[], year: number): string {
  const tax = taxYear(lots, year);
  return `${tax.count} sold in ${year}: ${money(tax.proceeds)} in, ${money(tax.profit)} profit${tax.count ? `, ${pct(tax.count ? tax.profit / tax.basis : 0)} return` : ""}.`;
}
