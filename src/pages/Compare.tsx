import { useMemo, useState } from "react";
import { CATEGORIES, money, pct, signedMoney, type Category } from "../lib/lots";
import { FEES } from "../lib/fees";
import { SHOP_GUIDES, sellRows, searchUrlFor } from "../lib/compare";
import { PAGE_META } from "../lib/meta";
import { useMeta } from "../lib/useMeta";
import { track } from "../lib/analytics";
import { Shell } from "./Fees";

type Mode = "sell" | "find";

function num(value: string): number {
  const n = Number.parseFloat(value);
  return Number.isFinite(n) ? n : 0;
}

/** 13.25%, not 13%, on a fee row. */
function feeLabel(value: number): string {
  return `${Math.round(value * 100) / 100}%`;
}

export function ComparePage() {
  const meta = PAGE_META.compare;
  useMeta(meta.title, meta.description);

  const [mode, setMode] = useState<Mode>("sell");
  const [price, setPrice] = useState("220");
  const [cost, setCost] = useState("150");
  const [ship, setShip] = useState("12");
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<"all" | Category>("all");

  const p = num(price);
  const c = num(cost);
  const sh = num(ship);

  const allRows = useMemo(() => sellRows(p, c, sh), [p, c, sh]);
  const rows =
    category === "all"
      ? allRows
      : allRows.filter((row) => row.universal || row.category === category);
  const best = rows[0];
  const losers = rows.filter((row) => row.profit < 0);

  function choose(next: Mode) {
    setMode(next);
    track("compare_mode", { mode: next });
  }

  return (
    <Shell>
      <p className="eyebrow">Free · eight marketplaces</p>
      <h1 className="fees__h1">Where to sell it — and where to find it</h1>
      <p className="fees__lede">
        One price, entered once: what you keep on eBay, StockX, GOAT, Grailed, Chrono24, Poshmark,
        Depop and Vinted. Turn it around and the same eight become one search for an item you want
        to buy. No account, no card, nothing to install.
      </p>

      <div className="compare__modes" role="tablist" aria-label="Which direction">
        <button
          role="tab"
          aria-selected={mode === "sell"}
          className={`compare__mode ${mode === "sell" ? "is-active" : ""}`}
          onClick={() => choose("sell")}
        >
          I'm selling
        </button>
        <button
          role="tab"
          aria-selected={mode === "find"}
          className={`compare__mode ${mode === "find" ? "is-active" : ""}`}
          onClick={() => choose("find")}
        >
          I'm buying
        </button>
      </div>

      {mode === "sell" ? (
        <div className="fees__panel">
          <div className="tabs compare__filter" role="tablist" aria-label="What are you selling">
            <button
              role="tab"
              aria-selected={category === "all"}
              className={`tabs__item ${category === "all" ? "is-active" : ""}`}
              onClick={() => setCategory("all")}
            >
              Everything
            </button>
            {CATEGORIES.map((c) => (
              <button
                key={c.key}
                role="tab"
                aria-selected={category === c.key}
                className={`tabs__item ${category === c.key ? "is-active" : ""}`}
                onClick={() => setCategory(c.key)}
              >
                {c.label}
              </button>
            ))}
          </div>

          <div className="grid">
            <label className="field">
              <span className="field__label">Your asking price</span>
              <div className="input-money">
                <span>$</span>
                <input
                  type="number"
                  inputMode="decimal"
                  min="0"
                  step="1"
                  value={price}
                  onChange={(e) => setPrice(e.target.value)}
                />
              </div>
            </label>
            <label className="field">
              <span className="field__label">What you paid</span>
              <div className="input-money">
                <span>$</span>
                <input
                  type="number"
                  inputMode="decimal"
                  min="0"
                  step="1"
                  value={cost}
                  onChange={(e) => setCost(e.target.value)}
                />
              </div>
            </label>
            <label className="field">
              <span className="field__label">Shipping you pay</span>
              <div className="input-money">
                <span>$</span>
                <input
                  type="number"
                  inputMode="decimal"
                  min="0"
                  step="1"
                  value={ship}
                  onChange={(e) => setShip(e.target.value)}
                />
              </div>
            </label>
          </div>

          <table className="ladder">
            <thead>
              <tr>
                <th scope="col">Marketplace</th>
                <th scope="col" className="num">
                  Fee
                </th>
                <th scope="col" className="num">
                  You keep
                </th>
                <th scope="col" className="num">
                  Profit
                </th>
                <th scope="col" className="num">
                  Return
                </th>
                <th scope="col">List it</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((row, index) => (
                <tr key={row.slug} className={index === 0 ? "compare__best" : undefined}>
                  <td>
                    <a className="fees__inline" href={`/fees/${row.slug}`}>
                      {row.name}
                    </a>
                    {index === 0 && <span className="compare__tag">highest net</span>}
                    {row.fee === 0 && (
                      <span className="compare__tag compare__tag--calm">buyer pays the fee</span>
                    )}
                  </td>
                  <td className="num">{feeLabel(row.fee)}</td>
                  <td className="num">{money(row.net)}</td>
                  <td className={`num ${row.profit >= 0 ? "good" : "bad"}`}>
                    {signedMoney(row.profit)}
                  </td>
                  <td className={`num ${row.roi >= 0 ? "good" : "bad"}`}>
                    {row.roi === 0 ? "—" : pct(row.roi)}
                  </td>
                  <td>
                    <a
                      className="fees__inline"
                      href={row.sellUrl}
                      target="_blank"
                      rel="noreferrer"
                      onClick={() => track("compare_sell_out", { market: row.slug })}
                    >
                      Sell on {row.name} ↗
                    </a>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          <p className="hint">
            {c <= 0
              ? "Add what you paid to turn the payout into profit."
              : losers.length === 0
                ? `At ${money(p)}, ${best.name} keeps the most: ${money(best.net)}.`
                : `${losers.length} of these lose money at ${money(p)}: ${losers
                    .map((row) => row.name)
                    .join(", ")}.`}{" "}
            This orders by who takes the smallest cut, not by where the item will sell. Every preset
            is a percentage of the same price, so the order holds at any price you type — and on
            Vinted your buyer pays the fee instead, which caps the ask you can get away with. Use
            the category filter to drop platforms that do not stock this kind of item.
          </p>
        </div>
      ) : (
        <div className="fees__panel">
          <label className="field field--wide">
            <span className="field__label">What are you looking for?</span>
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Jordan 1 Chicago size 10"
              aria-label="Item to search for"
            />
          </label>

          <table className="ladder">
            <thead>
              <tr>
                <th scope="col">Marketplace</th>
                <th scope="col">What the sticker price leaves out</th>
                <th scope="col">Search</th>
              </tr>
            </thead>
            <tbody>
              {SHOP_GUIDES.map((guide) => {
                const url = searchUrlFor(guide.slug, query);
                return (
                  <tr key={guide.slug}>
                    <td>{guide.name}</td>
                    <td className="compare__note">{guide.buyerNote}</td>
                    <td>
                      {url ? (
                        <a
                          className="fees__inline"
                          href={url}
                          target="_blank"
                          rel="noreferrer"
                          onClick={() => track("compare_search_out", { market: guide.slug })}
                        >
                          Search {guide.name} ↗
                        </a>
                      ) : (
                        <span className="compare__off">type an item first</span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>

          <p className="hint">
            Your words, that marketplace's own results — no prices copied or cached here. Judge the
            checkout total, not the sticker: shipping, tax and protection fees land after the listing
            price on every one of these.
          </p>
        </div>
      )}

      <section className="fees__prose">
        <h2>Why the order barely moves with the price</h2>
        <p>
          Every preset in this table is a percentage of the same number, so doubling the price
          doubles every fee and the ranking barely shifts. Vinted sits at the top because sellers pay
          nothing there — the buyer pays a protection fee on top instead, which quietly caps the ask
          your item can carry. Poshmark's flat 20% sinks to the bottom for the same reason it is easy
          to understand. What the table cannot know is demand: a $700 watch does not sell on Vinted at
          any fee, and a $12 shirt is not worth listing on Chrono24. Pick the category above to drop
          the platforms that do not stock the thing you are holding, and open a calculator when your
          real payout differs from the preset.
        </p>

        <h2>Where to look when you are the buyer</h2>
        <p>
          The same eight platforms hold the same item at different prices, and each adds its own
          amount before checkout — a processing fee here, a protection fee there, one flat shipping
          rate somewhere else. Flipsole does not mirror their listings; it opens each marketplace's
          own search for your words so you can compare real checkout totals in tabs instead of
          guessing which platform is cheaper.
        </p>

        <h2>Then keep the number</h2>
        <p>
          A comparison is a snapshot. <a href="/">The ledger</a> keeps the cost, the fee and the
          shipping next to every item you actually own, so the next decision starts from your own
          numbers rather than a preset. The eight individual calculators are on{" "}
          <a href="/fees">the fee calculator index</a>.
        </p>
      </section>

      <div className="fees__grid">
        {FEES.map((market) => (
          <a key={market.slug} className="fees__card" href={`/fees/${market.slug}`}>
            <strong>{market.name} fee calculator</strong>
            <span>Preset {feeLabel(market.fee)} · open the full breakdown</span>
          </a>
        ))}
      </div>
    </Shell>
  );
}
