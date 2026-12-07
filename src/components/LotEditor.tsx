import { useEffect, useState, type FormEvent } from "react";
import {
  CATEGORIES,
  CONDITIONS,
  MARKETS,
  blankLot,
  breakEven,
  categoryMeta,
  money,
  netPayout,
  pct,
  todayISO,
  type Category,
  type Lot,
  type LotStatus,
} from "../lib/lots";

type FormState = {
  category: Category;
  brand: string;
  model: string;
  colorway: string;
  size: string;
  condition: string;
  purchasePrice: string;
  purchaseDate: string;
  marketplace: string;
  feePct: string;
  shipCost: string;
  askPrice: string;
  status: LotStatus;
  soldPrice: string;
  soldDate: string;
  notes: string;
};

function toForm(lot: Lot): FormState {
  return {
    category: lot.category,
    brand: lot.brand,
    model: lot.model,
    colorway: lot.colorway,
    size: lot.size,
    condition: lot.condition,
    purchasePrice: lot.purchasePrice ? String(lot.purchasePrice) : "",
    purchaseDate: lot.purchaseDate,
    marketplace: lot.marketplace,
    feePct: String(lot.feePct),
    shipCost: lot.shipCost ? String(lot.shipCost) : "",
    askPrice: lot.askPrice ? String(lot.askPrice) : "",
    status: lot.status,
    soldPrice: lot.soldPrice != null ? String(lot.soldPrice) : "",
    soldDate: lot.soldDate ?? "",
    notes: lot.notes,
  };
}

function num(value: string): number {
  const n = Number.parseFloat(value);
  return Number.isFinite(n) ? n : 0;
}

interface Props {
  /** null when adding a new item. */
  lot: Lot | null;
  /** Category a new item starts in. */
  defaultCategory?: Category;
  onSave: (lot: Lot) => void;
  onClose: () => void;
}

export function LotEditor({ lot, defaultCategory = "sneakers", onSave, onClose }: Props) {
  const isNew = lot === null;
  const base = lot ?? blankLot(defaultCategory);
  const [form, setForm] = useState<FormState>(() => toForm(base));
  const [error, setError] = useState<string | null>(null);
  const meta = categoryMeta(form.category);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [onClose]);

  const set = <K extends keyof FormState>(key: K, value: FormState[K]) =>
    setForm((prev) => ({ ...prev, [key]: value }));

  const cost = num(form.purchasePrice);
  const fee = num(form.feePct);
  const ship = num(form.shipCost);
  const sale = form.status === "sold" ? num(form.soldPrice) : num(form.askPrice);
  const net = netPayout(sale, fee, ship);
  const profit = net - cost;
  const roi = cost > 0 ? profit / cost : 0;
  const floor = breakEven(cost, fee, ship);

  function handleMarketplace(name: string) {
    const market = MARKETS.find((m) => m.name === name);
    setForm((prev) => ({
      ...prev,
      marketplace: name,
      feePct: market ? String(market.fee) : prev.feePct,
    }));
  }

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!form.brand.trim() && !form.model.trim()) {
      setError("Give the item a brand or a model name.");
      return;
    }
    if (cost <= 0) {
      setError("Add what you paid — the profit maths needs a cost.");
      return;
    }
    if (form.status === "sold" && num(form.soldPrice) <= 0) {
      setError("Enter the price it sold for.");
      return;
    }

    const next: Lot = {
      ...base,
      category: form.category,
      brand: form.brand.trim(),
      model: form.model.trim(),
      colorway: form.colorway.trim(),
      size: form.size.trim(),
      condition: form.condition,
      purchasePrice: cost,
      purchaseDate: form.purchaseDate || todayISO(),
      marketplace: form.marketplace,
      feePct: fee,
      shipCost: ship,
      askPrice: num(form.askPrice),
      status: form.status,
      soldPrice: form.status === "sold" ? num(form.soldPrice) : undefined,
      soldDate: form.status === "sold" ? form.soldDate || todayISO() : undefined,
      notes: form.notes.trim(),
    };
    onSave(next);
  }

  return (
    <div className="drawer" role="dialog" aria-modal="true" aria-labelledby="drawer-title">
      <button className="drawer__backdrop" aria-label="Close" onClick={onClose} />
      <form className="drawer__panel" onSubmit={handleSubmit}>
        <header className="drawer__head">
          <div>
            <p className="eyebrow">{isNew ? "New lot" : "Edit lot"}</p>
            <h2 id="drawer-title">
              {isNew ? "Add an item" : `${base.brand} ${base.model}`}
            </h2>
          </div>
          <button type="button" className="icon-btn" onClick={onClose} aria-label="Close">
            ✕
          </button>
        </header>

        <div className="drawer__body">
          <fieldset className="group">
            <legend className="group__title">Category</legend>
            <div className="segmented segmented--wide">
              {CATEGORIES.map((c) => (
                <button
                  key={c.key}
                  type="button"
                  className={`segmented__item ${form.category === c.key ? "is-active" : ""}`}
                  onClick={() => set("category", c.key)}
                  aria-pressed={form.category === c.key}
                >
                  {c.label}
                </button>
              ))}
            </div>
          </fieldset>

          <fieldset className="group">
            <legend className="group__title">The item</legend>
            <div className="grid">
              <label className="field">
                <span className="field__label">Brand</span>
                <input
                  value={form.brand}
                  onChange={(e) => set("brand", e.target.value)}
                  placeholder={meta.brands[0]}
                  list="brands"
                  autoFocus
                />
              </label>
              <label className="field">
                <span className="field__label">{meta.sizeLabel}</span>
                <input
                  value={form.size}
                  onChange={(e) => set("size", e.target.value)}
                  placeholder={meta.sizePlaceholder}
                  inputMode="decimal"
                />
              </label>
              <label className="field field--wide">
                <span className="field__label">Model</span>
                <input
                  value={form.model}
                  onChange={(e) => set("model", e.target.value)}
                  placeholder={form.category === "watches" ? "Oyster Perpetual 41" : "Dunk Low"}
                />
              </label>
              <label className="field">
                <span className="field__label">{meta.detailLabel}</span>
                <input
                  value={form.colorway}
                  onChange={(e) => set("colorway", e.target.value)}
                  placeholder={meta.detailPlaceholder}
                />
              </label>
              <label className="field">
                <span className="field__label">Condition</span>
                <select value={form.condition} onChange={(e) => set("condition", e.target.value)}>
                  {CONDITIONS.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </label>
            </div>
            <datalist id="brands">
              {meta.brands.map((b) => (
                <option key={b} value={b} />
              ))}
            </datalist>
          </fieldset>

          <fieldset className="group">
            <legend className="group__title">What you paid</legend>
            <div className="grid">
              <label className="field">
                <span className="field__label">Cost</span>
                <div className="input-money">
                  <span>$</span>
                  <input
                    value={form.purchasePrice}
                    onChange={(e) => set("purchasePrice", e.target.value)}
                    placeholder="0"
                    inputMode="decimal"
                    type="number"
                    step="0.01"
                    min="0"
                  />
                </div>
              </label>
              <label className="field">
                <span className="field__label">Bought on</span>
                <input
                  type="date"
                  value={form.purchaseDate}
                  onChange={(e) => set("purchaseDate", e.target.value)}
                />
              </label>
            </div>
          </fieldset>

          <fieldset className="group">
            <legend className="group__title">Where it sells</legend>
            <div className="grid">
              <label className="field">
                <span className="field__label">Marketplace</span>
                <select
                  value={form.marketplace}
                  onChange={(e) => handleMarketplace(e.target.value)}
                >
                  {MARKETS.map((m) => (
                    <option key={m.name} value={m.name}>
                      {m.name}
                    </option>
                  ))}
                  <option value="Other">Other</option>
                </select>
              </label>
              <label className="field">
                <span className="field__label">Fee %</span>
                <input
                  value={form.feePct}
                  onChange={(e) => set("feePct", e.target.value)}
                  inputMode="decimal"
                  type="number"
                  step="0.01"
                  min="0"
                  max="100"
                />
              </label>
              <label className="field">
                <span className="field__label">Shipping you pay</span>
                <div className="input-money">
                  <span>$</span>
                  <input
                    value={form.shipCost}
                    onChange={(e) => set("shipCost", e.target.value)}
                    placeholder="0"
                    inputMode="decimal"
                    type="number"
                    step="0.01"
                    min="0"
                  />
                </div>
              </label>
              <label className="field">
                <span className="field__label">Asking price</span>
                <div className="input-money">
                  <span>$</span>
                  <input
                    value={form.askPrice}
                    onChange={(e) => set("askPrice", e.target.value)}
                    placeholder="0"
                    inputMode="decimal"
                    type="number"
                    step="0.01"
                    min="0"
                  />
                </div>
              </label>
            </div>
            <p className="hint">Fees come from the marketplace; override them any time.</p>
          </fieldset>

          <fieldset className="group">
            <legend className="group__title">Status</legend>
            <div className="segmented" role="group">
              {(["stock", "listed", "sold"] as LotStatus[]).map((s) => (
                <button
                  key={s}
                  type="button"
                  className={`segmented__item ${form.status === s ? "is-active" : ""}`}
                  onClick={() => set("status", s)}
                  aria-pressed={form.status === s}
                >
                  {s === "stock" ? "In stock" : s === "listed" ? "Listed" : "Sold"}
                </button>
              ))}
            </div>

            {form.status === "sold" && (
              <div className="grid grid--spaced">
                <label className="field">
                  <span className="field__label">Sold for</span>
                  <div className="input-money">
                    <span>$</span>
                    <input
                      value={form.soldPrice}
                      onChange={(e) => set("soldPrice", e.target.value)}
                      placeholder="0"
                      inputMode="decimal"
                      type="number"
                      step="0.01"
                      min="0"
                    />
                  </div>
                </label>
                <label className="field">
                  <span className="field__label">Sold on</span>
                  <input
                    type="date"
                    value={form.soldDate}
                    onChange={(e) => set("soldDate", e.target.value)}
                  />
                </label>
              </div>
            )}
          </fieldset>

          <label className="field field--wide">
            <span className="field__label">Notes</span>
            <textarea
              value={form.notes}
              onChange={(e) => set("notes", e.target.value)}
              rows={2}
              placeholder="Where you bought it, reference number, box and papers, who's interested…"
            />
          </label>

          <div className="preview">
            <div className="preview__row">
              <div>
                <span className="preview__label">You net</span>
                <strong>{money(net)}</strong>
              </div>
              <div>
                <span className="preview__label">Profit</span>
                <strong className={profit >= 0 ? "good" : "bad"}>{money(profit)}</strong>
              </div>
              <div>
                <span className="preview__label">ROI</span>
                <strong className={roi >= 0 ? "good" : "bad"}>{pct(roi)}</strong>
              </div>
            </div>
            <p className="preview__note">
              {cost <= 0
                ? "Add a cost to see your break-even price."
                : profit < 0
                  ? `This loses money. You need ${money(floor)} to break even.`
                  : `Break-even sits at ${money(floor)} — anything above that is profit.`}
            </p>
          </div>
        </div>

        <footer className="drawer__foot">
          {error && <p className="form-error">{error}</p>}
          <div className="drawer__actions">
            <button type="button" className="btn btn--ghost" onClick={onClose}>
              Cancel
            </button>
            <button type="submit" className="btn btn--primary">
              {isNew ? "Add to ledger" : "Save changes"}
            </button>
          </div>
        </footer>
      </form>
    </div>
  );
}
