import { useState, type ReactNode } from "react";
import { breakEven, money, netPayout, pct, profitOf, signedMoney } from "../lib/lots";
import { FEES, feeMarketBySlug, type FeeMarket } from "../lib/fees";
import { useMeta } from "../lib/useMeta";
import { PAGE_META, feeMeta } from "../lib/meta";
import { track } from "../lib/analytics";

function num(value: string): number {
  const n = Number.parseFloat(value);
  return Number.isFinite(n) ? n : 0;
}

/** 13.25%, not 13%, on a fee row. */
function feeLabel(value: number): string {
  return `${Math.round(value * 100) / 100}%`;
}

export function Shell({ children }: { children: ReactNode }) {
  return (
    <div className="app">
      <header className="topbar">
        <a className="brand" href="/" aria-label="Flipsole home">
          <span className="brand__mark" aria-hidden="true">
            <svg viewBox="0 0 24 24">
              <path d="M12.9 1.6 5 13.4h6L8.4 22.4 20 9.9h-6.3l3.6-8.3Z" />
            </svg>
          </span>
          <span>
            <span className="brand__name">Flipsole</span>
            <span className="brand__tag">Resale ledger</span>
          </span>
        </a>
        <a className="btn btn--primary" href="/">
          Track your flips
        </a>
      </header>

      <main className="page fees">
        {children}
        <footer className="site-foot">
          <div className="site-foot__links">
            <span>Calculators</span>
            {FEES.slice(0, 4).map((m) => (
              <a key={m.slug} href={`/fees/${m.slug}`}>
                {m.name}
              </a>
            ))}
            <a href="/fees">All eight</a>
          </div>
          <p className="site-foot__fine">
            Fee presets are starting points, not quotes: platforms change rates and your account may
            differ. Some marketplace links earn Flipsole a commission at no cost to you.
          </p>
          <div className="site-foot__meta">
            <a href="/privacy">Privacy</a>
            <a href="/terms">Terms</a>
            <a href="/disclosure">Affiliate disclosure</a>
          </div>
        </footer>
      </main>
    </div>
  );
}

function Ladder({ market, sale, cost, fee, ship }: {
  market: FeeMarket;
  sale: number;
  cost: number;
  fee: number;
  ship: number;
}) {
  const steps = [0.8, 0.9, 1, 1.1, 1.2];
  return (
    <div className="calc__ladder">
      <table className="ladder">
        <thead>
          <tr>
            <th scope="col">If it sells for</th>
            <th scope="col" className="num">
              {market.name} fee
            </th>
            <th scope="col" className="num">
              You net
            </th>
            <th scope="col" className="num">
              Profit
            </th>
          </tr>
        </thead>
        <tbody>
          {steps.map((step) => {
            const price = Math.max(0, Math.round(sale * step));
            const profit = profitOf(price, cost, fee, ship);
            return (
              <tr key={step}>
                <td>{money(price)}</td>
                <td className="num">−{money((price * fee) / 100)}</td>
                <td className="num">{money(netPayout(price, fee, ship))}</td>
                <td className={`num ${profit >= 0 ? "good" : "bad"}`}>{signedMoney(profit)}</td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

export function FeeCalculatorPage({ market }: { market: FeeMarket }) {
  const meta = feeMeta(market);
  useMeta(meta.title, meta.description);

  const [sale, setSale] = useState("120");
  const [cost, setCost] = useState("70");
  const [ship, setShip] = useState("12");
  const [fee, setFee] = useState(String(market.fee));

  const s = num(sale);
  const c = num(cost);
  const sh = num(ship);
  const f = num(fee);

  const feeAmount = (s * f) / 100;
  const net = netPayout(s, f, sh);
  const profit = net - c;
  const roi = c > 0 ? profit / c : 0;
  const floor = breakEven(c, f, sh);

  const others = FEES.filter((m) => m.slug !== market.slug).slice(0, 3);

  return (
    <Shell>
      <p className="eyebrow">Free calculator · {market.name}</p>
      <h1 className="fees__h1">{market.h1}</h1>
      <p className="fees__lede">{market.blurb}</p>

      <div className="calc">
        <form className="calc__form" onSubmit={(e) => e.preventDefault()}>
          <h2>Your numbers</h2>
          <div className="grid">
            <label className="field">
              <span className="field__label">Sale price</span>
              <div className="input-money">
                <span>$</span>
                <input
                  type="number"
                  inputMode="decimal"
                  min="0"
                  step="0.01"
                  value={sale}
                  onChange={(e) => setSale(e.target.value)}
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
                  step="0.01"
                  value={cost}
                  onChange={(e) => setCost(e.target.value)}
                />
              </div>
            </label>
            <label className="field">
              <span className="field__label">Fee %</span>
              <input
                type="number"
                inputMode="decimal"
                min="0"
                max="100"
                step="0.01"
                value={fee}
                onChange={(e) => setFee(e.target.value)}
              />
            </label>
            <label className="field">
              <span className="field__label">Shipping you pay</span>
              <div className="input-money">
                <span>$</span>
                <input
                  type="number"
                  inputMode="decimal"
                  min="0"
                  step="0.01"
                  value={ship}
                  onChange={(e) => setShip(e.target.value)}
                />
              </div>
            </label>
          </div>
          <p className="hint">
            Fee presets change. If your last payout disagreed with this, use the rate it implied.
          </p>
        </form>

        <div className="calc__out">
          <h2>Your payout</h2>
          <div className="calc__big">
            <span className="k">You keep</span>
            <strong>{money(net)}</strong>
          </div>
          <div className="calc__rows">
            <div className="calc__row">
              <span>
                {market.name} fee ({feeLabel(f)})
              </span>
              <b>−{money(feeAmount)}</b>
            </div>
            <div className="calc__row">
              <span>Shipping</span>
              <b>−{money(sh)}</b>
            </div>
            <div className="calc__row">
              <span>Cost</span>
              <b>−{money(c)}</b>
            </div>
            <div className="calc__row">
              <span>Profit</span>
              <b className={profit >= 0 ? "good" : "bad"}>{signedMoney(profit)}</b>
            </div>
            <div className="calc__row">
              <span>Return on cost</span>
              <b className={roi >= 0 ? "good" : "bad"}>{pct(roi)}</b>
            </div>
            <div className="calc__row">
              <span>Break-even price</span>
              <b>{money(floor)}</b>
            </div>
          </div>
          <p className="calc__note">
            {c <= 0
              ? "Add what you paid to see profit and break-even."
              : profit < 0
                ? `At ${money(s)} this loses money. You need ${money(floor)} just to break even.`
                : `Anything above ${money(floor)} is profit. Below it, you are paying to sell.`}
          </p>
        </div>
      </div>

      <Ladder market={market} sale={s} cost={c} fee={f} ship={sh} />

      <section className="fees__prose">
        <h2>How the {market.name} fee works</h2>
        <p>{market.feeNote}</p>

        <h2>Three things the fee hides</h2>
        <ul>
          {market.tips.map((tip) => (
            <li key={tip}>{tip}</li>
          ))}
        </ul>

        <h2>Questions</h2>
        {market.faqs.map((faq) => (
          <details key={faq.q}>
            <summary>{faq.q}</summary>
            <p>{faq.a}</p>
          </details>
        ))}
      </section>

      <aside className="fees__cta">
        <div>
          <h2>Stop guessing on the next one</h2>
          <p>
            Flipsole keeps the cost, fees and shipping for every item, so the profit is already
            worked out before you list.
          </p>
        </div>
        <a
          className="btn btn--primary"
          href="/"
          onClick={() => track("calc_to_ledger", { market: market.slug })}
        >
          Open the ledger
        </a>
      </aside>

      <div className="fees__more">
        {others.map((m) => (
          <a key={m.slug} href={`/fees/${m.slug}`}>
            {m.name} fee calculator
          </a>
        ))}
      </div>
    </Shell>
  );
}

export function FeesIndex() {
  const meta = PAGE_META.fees;
  useMeta(meta.title, meta.description);

  const [price, setPrice] = useState("120");
  const p = num(price);

  return (
    <Shell>
      <p className="eyebrow">Free calculators</p>
      <h1 className="fees__h1">Resale fee calculators: what do you actually keep?</h1>
      <p className="fees__lede">
        Every resale platform takes its cut before you see the money. Pick a marketplace, put in your
        cost and price, and see the profit you keep — not the sale price you brag about.
      </p>

      <div className="fees__panel">
        <label className="field">
          <span className="field__label">Compare a sale price across every platform</span>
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
        <table className="ladder">
          <thead>
            <tr>
              <th scope="col">Marketplace</th>
              <th scope="col" className="num">
                Preset fee
              </th>
              <th scope="col" className="num">
                Fee on {money(p)}
              </th>
              <th scope="col" className="num">
                You keep
              </th>
            </tr>
          </thead>
          <tbody>
            {FEES.map((m) => (
              <tr key={m.slug}>
                <td>
                  <a className="fees__inline" href={`/fees/${m.slug}`}>
                    {m.name}
                  </a>
                </td>
                <td className="num">{feeLabel(m.fee)}</td>
                <td className="num">−{money((p * m.fee) / 100)}</td>
                <td className="num">{money(p - (p * m.fee) / 100)}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <p className="hint">
          Before your cost and shipping. Presets only; open a calculator to use your real rate.
        </p>
      </div>

      <div className="fees__grid">
        {FEES.map((m) => (
          <a key={m.slug} className="fees__card" href={`/fees/${m.slug}`}>
            <strong>{m.name} fee calculator</strong>
            <span>
              Preset {feeLabel(m.fee)} · {m.category.charAt(0).toUpperCase() + m.category.slice(1)}
            </span>
          </a>
        ))}
      </div>

      <section className="fees__prose">
        <h2>How to use a reselling calculator</h2>
        <p>
          Every calculator here answers the same question: after the marketplace takes its cut, what
          is left? The order you enter the numbers in matters more than the numbers themselves.
        </p>
        <ol>
          <li>
            <b>Use the price you expect to accept</b>, not the ask you post. Offers are normal on
            every resale platform, so the sale price is the only one that pays you.
          </li>
          <li>
            <b>Use the fee your last payout implied.</b> The presets are starting points; category,
            seller level and payment processing can move the real rate several points.
          </li>
          <li>
            <b>Add the shipping you actually pay.</b> A free-shipping listing is a discount plus a
            label cost, and both come out of your side of the sale.
          </li>
        </ol>

        <h2>Why the sale price is not the profit</h2>
        <p>
          A $120 sale at a 13.25% fee and $12 of shipping leaves about $92 before you count the cost
          of the item. If you paid $70, the flip made roughly $22 — a 31% return, not the $50 the
          price tag suggests. That gap is the whole argument for keeping a ledger:{" "}
          <a href="/">Flipsole</a> holds the cost, fee and shipping for every item, so the same
          arithmetic runs before you buy the next one instead of after the payout.
        </p>
      </section>
    </Shell>
  );
}

export function feeMarket(slug: string): FeeMarket | undefined {
  return feeMarketBySlug(slug);
}
