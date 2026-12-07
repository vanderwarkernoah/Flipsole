import { lotProfit, money, pct, signedMoney, type Lot } from "./lots";
import { SITE_HOST } from "./site";

export interface MonthSummary {
  label: string;
  realized: number;
  soldCount: number;
  roi: number;
  best: { label: string; profit: number } | null;
}

/** Everything sold in the current calendar month. */
export function monthSummary(lots: Lot[], now = new Date()): MonthSummary {
  const key = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`;
  const sold = lots.filter((lot) => lot.status === "sold" && (lot.soldDate ?? "").startsWith(key));

  let realized = 0;
  let basis = 0;
  let best: MonthSummary["best"] = null;

  for (const lot of sold) {
    const profit = lotProfit(lot);
    realized += profit;
    basis += lot.purchasePrice;
    if (!best || profit > best.profit) {
      best = { label: `${lot.brand} ${lot.model}`.trim(), profit };
    }
  }

  return {
    label: now.toLocaleDateString("en-US", { month: "long", year: "numeric" }),
    realized,
    soldCount: sold.length,
    roi: basis > 0 ? realized / basis : 0,
    best,
  };
}

const PAPER = "#f3f1ea";
const INK = "#16150f";
const ACCENT = "#ff4a17";
const SOFT = "#605e53";
const GOOD_ON_DARK = "#6ee7a0";
const BAD_ON_DARK = "#ff8b74";
const MONO = "ui-monospace, SFMono-Regular, Menlo, Consolas, monospace";
const SANS = "-apple-system, BlinkMacSystemFont, 'Helvetica Neue', Arial, sans-serif";

function rounded(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function bolt(ctx: CanvasRenderingContext2D, x: number, y: number, size: number) {
  const s = size / 24;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  ctx.beginPath();
  ctx.moveTo(12.9, 1.6);
  ctx.lineTo(5, 13.4);
  ctx.lineTo(11, 13.4);
  ctx.lineTo(8.4, 22.4);
  ctx.lineTo(20, 9.9);
  ctx.lineTo(13.7, 9.9);
  ctx.lineTo(17.3, 1.6);
  ctx.closePath();
  ctx.fillStyle = ACCENT;
  ctx.fill();
  ctx.restore();
}

function label(ctx: CanvasRenderingContext2D, text: string, x: number, y: number) {
  ctx.fillStyle = "#a8a597";
  ctx.font = `500 22px ${MONO}`;
  ctx.fillText(text.toUpperCase(), x, y);
}

export function drawMonthCard(summary: MonthSummary): HTMLCanvasElement {
  const canvas = document.createElement("canvas");
  canvas.width = 1080;
  canvas.height = 1350;
  const ctx = canvas.getContext("2d");
  if (!ctx) return canvas;

  ctx.fillStyle = PAPER;
  ctx.fillRect(0, 0, 1080, 1350);

  // Brand row
  ctx.fillStyle = INK;
  rounded(ctx, 72, 72, 68, 68, 18);
  ctx.fill();
  bolt(ctx, 90, 90, 32);
  ctx.fillStyle = INK;
  ctx.font = `650 38px ${SANS}`;
  ctx.fillText("Flipsole", 160, 118);
  ctx.fillStyle = SOFT;
  ctx.font = `500 20px ${MONO}`;
  ctx.textAlign = "right";
  ctx.fillText("RESALE LEDGER", 1008, 116);
  ctx.textAlign = "left";

  // Month
  ctx.fillStyle = SOFT;
  ctx.font = `500 22px ${MONO}`;
  ctx.fillText("THIS MONTH", 72, 268);
  ctx.fillStyle = INK;
  ctx.font = `650 88px ${SANS}`;
  ctx.fillText(summary.label, 72, 360);

  // Profit block
  ctx.fillStyle = INK;
  rounded(ctx, 72, 424, 936, 424, 40);
  ctx.fill();
  label(ctx, "Realized profit", 124, 512);
  ctx.fillStyle = summary.realized >= 0 ? GOOD_ON_DARK : BAD_ON_DARK;
  ctx.font = `600 152px ${MONO}`;
  ctx.fillText(signedMoney(summary.realized), 116, 676);
  ctx.fillStyle = "#bdb9ab";
  ctx.font = `400 26px ${SANS}`;
  ctx.fillText("after marketplace fees and shipping", 124, 736);

  // Three stats
  const cols = [
    { label: "Items sold", value: String(summary.soldCount) },
    { label: "Return", value: pct(summary.roi) },
    {
      label: "Best flip",
      value: summary.best ? signedMoney(summary.best.profit) : "—",
    },
  ];
  cols.forEach((col, i) => {
    const x = 72 + i * 320;
    ctx.fillStyle = SOFT;
    ctx.font = `500 20px ${MONO}`;
    ctx.fillText(col.label.toUpperCase(), x, 950);
    ctx.fillStyle = INK;
    ctx.font = `600 64px ${MONO}`;
    ctx.fillText(col.value, x, 1024);
    if (i === 2 && summary.best) {
      ctx.fillStyle = "#8f8c7e";
      ctx.font = `400 22px ${SANS}`;
      const name = summary.best.label.length > 22 ? `${summary.best.label.slice(0, 21)}…` : summary.best.label;
      ctx.fillText(name, x, 1062);
    }
  });

  // Footer
  ctx.strokeStyle = "#d8d4c6";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(72, 1180);
  ctx.lineTo(1008, 1180);
  ctx.stroke();

  bolt(ctx, 72, 1222, 34);
  ctx.fillStyle = INK;
  ctx.font = `600 30px ${SANS}`;
  ctx.fillText("Know your profit before you ship.", 122, 1252);
  ctx.fillStyle = SOFT;
  ctx.font = `500 20px ${MONO}`;
  ctx.textAlign = "right";
  ctx.fillText("FLIPSOLE", 1008, 1252);

  // The card travels further than the app does, so it carries the address it
  // came from.
  const host = SITE_HOST;
  if (host) {
    ctx.fillStyle = "#a8a597";
    ctx.font = `500 22px ${MONO}`;
    ctx.fillText(host, 1008, 1312);
  }
  ctx.textAlign = "left";

  return canvas;
}

function fileName(summary: MonthSummary): string {
  return `flipsole-${summary.label.toLowerCase().replace(/\s+/g, "-")}.png`;
}

/**
 * Hands the card to the phone's share sheet when it can take a file, and
 * downloads it everywhere else.
 */
export async function shareMonthCard(lots: Lot[]): Promise<"shared" | "downloaded"> {
  const summary = monthSummary(lots);
  const canvas = drawMonthCard(summary);
  const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, "image/png"));
  if (!blob) throw new Error("Could not draw the card");

  const file = new File([blob], fileName(summary), { type: "image/png" });
  if (typeof navigator.canShare === "function" && navigator.canShare({ files: [file] })) {
    await navigator.share({
      files: [file],
      title: `Flipsole — ${summary.label}`,
      text: `${money(summary.realized)} realized on ${summary.soldCount} ${
        summary.soldCount === 1 ? "sale" : "sales"
      } this month.`,
    });
    return "shared";
  }

  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = fileName(summary);
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  return "downloaded";
}
