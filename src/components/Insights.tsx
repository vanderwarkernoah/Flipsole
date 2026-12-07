import { useEffect, useMemo, useState } from "react";
import {
  categoryBreakdown,
  daysHeld,
  deadStock,
  downloadCsv,
  inventoryCsv,
  soldYears,
  taxCsv,
  taxYear,
} from "../lib/reports";
import { money, pct, signedMoney, todayISO, type Lot } from "../lib/lots";
import { monthSummary, shareMonthCard } from "../lib/shareCard";
import { track } from "../lib/analytics";

interface Props {
  lots: Lot[];
  onOpen: (lot: Lot) => void;
}

/**
 * The part of the ledger a spreadsheet makes you build yourself: what is dead,
 * which category earns, what the tax year looks like, and a card worth posting.
 */
export function Insights({ lots, onOpen }: Props) {
  const years = useMemo(() => {
    const found = soldYears(lots);
    return found.length ? found : [new Date().getFullYear()];
  }, [lots]);

  const [year, setYear] = useState(() => years[0]);
  const [staleDays, setStaleDays] = useState(60);
  const [note, setNote] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!years.includes(year)) setYear(years[0]);
  }, [years, year]);

  useEffect(() => {
    if (!note) return;
    const timer = window.setTimeout(() => setNote(null), 5000);
    return () => window.clearTimeout(timer);
  }, [note]);

  const stale = useMemo(() => deadStock(lots, staleDays), [lots, staleDays]);
  const staleCapital = useMemo(
    () => stale.reduce((sum, lot) => sum + lot.purchasePrice, 0),
    [stale],
  );
  const categories = useMemo(() => categoryBreakdown(lots), [lots]);
  const tax = useMemo(() => taxYear(lots, year), [lots, year]);
  const month = useMemo(() => monthSummary(lots), [lots]);

  function exportInventory() {
    downloadCsv(inventoryCsv(lots), `flipsole-inventory-${todayISO()}.csv`);
    track("csv_export", { kind: "inventory" });
    setNote("Inventory CSV downloaded.");
  }

  function exportTax() {
    downloadCsv(taxCsv(lots, year), `flipsole-tax-${year}.csv`);
    track("csv_export", { kind: "tax", year });
    setNote(`Tax CSV for ${year} downloaded.`);
  }

  async function share() {
    setBusy(true);
    try {
      const result = await shareMonthCard(lots);
      track("share_card", { result });
      setNote(result === "shared" ? "Card shared." : "Card saved as a PNG.");
    } catch {
      setNote("This browser could not create the card.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="insights" aria-label="Insights">
      <div className="insights__head">
        <div>
          <p className="eyebrow">Insights</p>
          <h2>Where your money sits</h2>
        </div>
        {note && (
          <p className="insight__status" role="status">
            {note}
          </p>
        )}
      </div>

      <div className="insight-grid">
        <article className="insight">
          <p className="insight__label">This month</p>
          <p className={`insight__value ${month.realized >= 0 ? "good" : "bad"}`}>
            {signedMoney(month.realized)}
          </p>
          <p className="insight__note">
            {month.soldCount === 0
              ? `Nothing sold in ${month.label} yet.`
              : `${month.label}: ${month.soldCount} sold, ${pct(month.roi)} return${
                  month.best ? `, best ${month.best.label}` : ""
                }.`}
          </p>
          <div className="insight__actions">
            <button
              className="btn btn--ghost"
              onClick={share}
              disabled={month.soldCount === 0 || busy}
              title={
                month.soldCount === 0 ? "Sell something this month to make a card" : undefined
              }
            >
              {busy ? "Making card…" : "Share card"}
            </button>
          </div>
        </article>

        <article className="insight">
          <p className="insight__label">Dead stock</p>
          <p className="insight__value">{money(staleCapital)}</p>
          <p className="insight__note">
            {stale.length === 0
              ? `Nothing has sat for ${staleDays}+ days.`
              : `${stale.length} ${stale.length === 1 ? "item" : "items"} unsold for ${staleDays}+ days.`}
          </p>
          <label className="insight__select">
            Sitting for
            <select value={staleDays} onChange={(e) => setStaleDays(Number(e.target.value))}>
              <option value={30}>30+ days</option>
              <option value={60}>60+ days</option>
              <option value={90}>90+ days</option>
            </select>
          </label>
          {stale.length > 0 && (
            <ul className="insight__list">
              {stale.slice(0, 3).map((lot) => (
                <li key={lot.id}>
                  <button onClick={() => onOpen(lot)} title="Open this item">
                    <b>
                      {lot.brand} {lot.model}
                    </b>
                    <span>
                      {daysHeld(lot)}d · {money(lot.purchasePrice)}
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </article>

        <article className="insight">
          <p className="insight__label">Category performance</p>
          <table>
            <thead>
              <tr>
                <th>Category</th>
                <th className="num">Open</th>
                <th className="num">Capital</th>
                <th className="num">Realized</th>
                <th className="num">ROI</th>
              </tr>
            </thead>
            <tbody>
              {categories.map((row) => (
                <tr key={row.category}>
                  <td>{row.label}</td>
                  <td className="num">{row.open}</td>
                  <td className="num">{money(row.capital)}</td>
                  <td className={`num ${row.realized < 0 ? "bad" : "good"}`}>
                    {signedMoney(row.realized)}
                  </td>
                  <td className={`num ${row.roi < 0 ? "bad" : "good"}`}>
                    {row.sold ? pct(row.roi) : "—"}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          <p className="insight__note">
            Buy more of what pays. A category with capital tied up and no sales is a warning, not a
            hobby.
          </p>
        </article>

        <article className="insight">
          <p className="insight__label">Tax year</p>
          <label className="insight__select">
            Year
            <select value={year} onChange={(e) => setYear(Number(e.target.value))}>
              {years.map((y) => (
                <option key={y} value={y}>
                  {y}
                </option>
              ))}
            </select>
          </label>
          <p className="insight__value">{signedMoney(tax.profit)}</p>
          <p className="insight__note">
            {tax.count} sold · {money(tax.proceeds)} gross · {money(tax.fees + tax.shipping)} fees
            and shipping · {money(tax.basis)} cost basis.
          </p>
          <div className="insight__actions">
            <button className="btn btn--ghost" onClick={exportTax} disabled={tax.count === 0}>
              Tax CSV
            </button>
            <button className="btn btn--ghost" onClick={exportInventory}>
              Inventory CSV
            </button>
          </div>
          <p className="insight__note">
            A starting point for your records, not tax advice. Check what your jurisdiction wants.
          </p>
        </article>
      </div>
    </section>
  );
}
