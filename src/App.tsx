import { useEffect, useMemo, useState } from "react";
import { Insights } from "./components/Insights";
import { InventoryTable } from "./components/InventoryTable";
import { ListingSheet } from "./components/ListingSheet";
import { LotEditor } from "./components/LotEditor";
import {
  CATEGORIES,
  money,
  pct,
  signedMoney,
  summarize,
  todayISO,
  type Category,
  type Lot,
  type LotStatus,
} from "./lib/lots";
import { SEED_LOTS } from "./lib/seed";
import { clearLots, loadLots, saveLots } from "./lib/storage";
import { track } from "./lib/analytics";
import { useMeta } from "./lib/useMeta";
import { PAGE_META } from "./lib/meta";

type Filter = "all" | LotStatus;
type CategoryFilter = "all" | Category;
type Sort = "recent" | "profit" | "roi";

const FILTERS: { key: Filter; label: string }[] = [
  { key: "all", label: "All" },
  { key: "stock", label: "In stock" },
  { key: "listed", label: "Listed" },
  { key: "sold", label: "Sold" },
];

export default function App() {
  const [lots, setLots] = useState<Lot[]>([]);
  const [hydrated, setHydrated] = useState(false);
  const [editor, setEditor] = useState<{
    lot: Lot | null;
    category: Category;
    nonce: number;
  } | null>(null);
  const [filter, setFilter] = useState<Filter>("all");
  const [categoryFilter, setCategoryFilter] = useState<CategoryFilter>("all");
  const [sort, setSort] = useState<Sort>("recent");
  const [query, setQuery] = useState("");
  const [undo, setUndo] = useState<Lot | null>(null);
  const [listing, setListing] = useState<Lot | null>(null);

  useMeta(PAGE_META.home.title, PAGE_META.home.description);

  useEffect(() => {
    setLots(loadLots());
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (hydrated) saveLots(lots);
  }, [lots, hydrated]);

  useEffect(() => {
    if (!undo) return;
    const timer = window.setTimeout(() => setUndo(null), 6000);
    return () => window.clearTimeout(timer);
  }, [undo]);

  const stats = useMemo(() => summarize(lots), [lots]);

  const inCategory = useMemo(
    () => (categoryFilter === "all" ? lots : lots.filter((lot) => lot.category === categoryFilter)),
    [lots, categoryFilter],
  );

  const rows = useMemo(() => {
    const q = query.trim().toLowerCase();
    const filtered = inCategory.filter((lot) => {
      if (filter !== "all" && lot.status !== filter) return false;
      if (!q) return true;
      const haystack = [lot.brand, lot.model, lot.colorway, lot.size, lot.notes]
        .join(" ")
        .toLowerCase();
      return haystack.includes(q);
    });

    const sorted = [...filtered];
    if (sort === "recent") {
      sorted.sort((a, b) => b.purchaseDate.localeCompare(a.purchaseDate));
    }
    if (sort === "profit") {
      sorted.sort((a, b) => lotValue(b) - lotValue(a));
    }
    if (sort === "roi") {
      sorted.sort((a, b) => lotRate(b) - lotRate(a));
    }
    return sorted;
  }, [inCategory, filter, sort, query]);

  const counts: Record<Filter, number> = {
    all: inCategory.length,
    stock: inCategory.filter((l) => l.status === "stock").length,
    listed: inCategory.filter((l) => l.status === "listed").length,
    sold: inCategory.filter((l) => l.status === "sold").length,
  };

  function openNew() {
    const category: Category = categoryFilter === "all" ? "sneakers" : categoryFilter;
    setEditor({ lot: null, category, nonce: Date.now() });
  }

  function openEdit(lot: Lot) {
    setEditor({ lot, category: lot.category, nonce: Date.now() });
  }

  function openSell(lot: Lot) {
    setEditor({
      lot: {
        ...lot,
        status: "sold",
        soldPrice: lot.soldPrice ?? (lot.askPrice || undefined),
        soldDate: lot.soldDate ?? todayISO(),
      },
      category: lot.category,
      nonce: Date.now(),
    });
  }

  function save(lot: Lot) {
    const exists = lots.some((l) => l.id === lot.id);
    setLots((prev) =>
      prev.some((l) => l.id === lot.id) ? prev.map((l) => (l.id === lot.id ? lot : l)) : [lot, ...prev],
    );
    track(exists ? "item_updated" : "item_added", { category: lot.category, status: lot.status });
    setEditor(null);
  }

  /** Called from the listing kit once the item is actually live somewhere. */
  function markListed(lot: Lot, marketplace: string, feePct: number) {
    save({ ...lot, status: "listed", marketplace, feePct });
    setListing(null);
  }

  function remove(lot: Lot) {
    setLots((prev) => prev.filter((l) => l.id !== lot.id));
    setUndo(lot);
  }

  function restore() {
    if (!undo) return;
    const back = undo;
    setLots((prev) => (prev.some((l) => l.id === back.id) ? prev : [back, ...prev]));
    setUndo(null);
  }

  function loadSamples() {
    setLots((prev) => [...SEED_LOTS.map((l) => ({ ...l, id: crypto.randomUUID() })), ...prev]);
    track("sample_data_loaded");
  }

  function eraseAll() {
    const ok = window.confirm(
      "Erase every item in this ledger from this browser? This cannot be undone.",
    );
    if (!ok) return;
    clearLots();
    setLots([]);
    setUndo(null);
    track("data_erased");
  }

  return (
    <div className="app">
      <header className="topbar">
        <div className="brand">
          <span className="brand__mark" aria-hidden="true">
            <svg viewBox="0 0 24 24">
              <path d="M12.9 1.6 5 13.4h6L8.4 22.4 20 9.9h-6.3l3.6-8.3Z" />
            </svg>
          </span>
          <span>
            <span className="brand__name">Flipsole</span>
            <span className="brand__tag">Resale ledger</span>
          </span>
        </div>
        <button className="btn btn--primary" onClick={openNew}>
          Add an item
        </button>
      </header>

      <main className="page">
        <section className="intro">
          <p className="eyebrow">Resale, in numbers</p>
          <h1>Know your profit before you ship.</h1>
          <p className="intro__sub">
            Sneakers, watches, clothing — log what you pay, the fees and shipping it takes to sell,
            and what you actually keep, before you post a listing.
          </p>
        </section>

        <ul className="freebar" aria-label="What Flipsole costs">
          <li>
            <b>$0, forever</b>
            <span>No subscription, no 14-day trial, no card.</span>
          </li>
          <li>
            <b>No account</b>
            <span>Open the page and log the next item.</span>
          </li>
          <li>
            <b>Nothing uploaded</b>
            <span>Inventory stays in this browser, on this device.</span>
          </li>
        </ul>

        <section className="stats" aria-label="Ledger summary">
          <article className="stat">
            <p className="stat__label">Capital in stock</p>
            <p className="stat__value">{money(stats.capital)}</p>
            <p className="stat__note">
              {stats.openCount} {stats.openCount === 1 ? "item" : "items"} not yet sold
            </p>
          </article>
          <article className="stat">
            <p className="stat__label">Profit at ask</p>
            <p className={`stat__value ${stats.expected < 0 ? "bad" : ""}`}>
              {signedMoney(stats.expected)}
            </p>
            <p className="stat__note">if everything sells at your asking price</p>
          </article>
          <article className="stat">
            <p className="stat__label">Realized profit</p>
            <p className={`stat__value ${stats.realized < 0 ? "bad" : stats.realized > 0 ? "good" : ""}`}>
              {signedMoney(stats.realized)}
            </p>
            <p className="stat__note">
              {stats.soldCount} {stats.soldCount === 1 ? "item" : "items"} sold
            </p>
          </article>
          <article className="stat">
            <p className="stat__label">Return on sold</p>
            <p className={`stat__value ${stats.avgRoi < 0 ? "bad" : stats.avgRoi > 0 ? "good" : ""}`}>
              {pct(stats.avgRoi)}
            </p>
            <p className="stat__note">profit ÷ cost, on sold items</p>
          </article>
        </section>

        {lots.length === 0 ? (
          <section className="empty">
            <div className="empty__mark" aria-hidden="true">
              <svg viewBox="0 0 24 24">
                <path d="M12.9 1.6 5 13.4h6L8.4 22.4 20 9.9h-6.3l3.6-8.3Z" />
              </svg>
            </div>
            <h2>Your ledger is empty</h2>
            <p>
              Add the next item you buy and Flipsole works out the break-even price, the fees and
              the profit you walk away with.
            </p>
            <div className="empty__actions">
              <button className="btn btn--primary" onClick={openNew}>
                Add your first item
              </button>
              <button className="btn btn--ghost" onClick={loadSamples}>
                Load sample inventory
              </button>
            </div>
          </section>
        ) : (
          <>
            <section className="inventory">
            <div className="toolbar">
              <div className="search">
                <svg viewBox="0 0 24 24" aria-hidden="true">
                  <circle cx="11" cy="11" r="6.5" />
                  <path d="m16 16 4.5 4.5" />
                </svg>
                <input
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search items, sizes, notes"
                  aria-label="Search inventory"
                />
              </div>

              <div className="tabs" role="tablist" aria-label="Filter by status">
                {FILTERS.map((f) => (
                  <button
                    key={f.key}
                    role="tab"
                    aria-selected={filter === f.key}
                    className={`tabs__item ${filter === f.key ? "is-active" : ""}`}
                    onClick={() => setFilter(f.key)}
                  >
                    {f.label}
                    <span className="tabs__count">{counts[f.key]}</span>
                  </button>
                ))}
              </div>

              <label className="sort">
                <span className="sr-only">Filter by category</span>
                <select
                  value={categoryFilter}
                  onChange={(e) => setCategoryFilter(e.target.value as CategoryFilter)}
                >
                  <option value="all">All categories</option>
                  {CATEGORIES.map((c) => (
                    <option key={c.key} value={c.key}>
                      {c.label}
                    </option>
                  ))}
                </select>
              </label>

              <label className="sort">
                <span className="sr-only">Sort by</span>
                <select value={sort} onChange={(e) => setSort(e.target.value as Sort)}>
                  <option value="recent">Newest buys</option>
                  <option value="profit">Biggest profit</option>
                  <option value="roi">Best ROI</option>
                </select>
              </label>
            </div>

            <div className="panel">
              <InventoryTable
                lots={rows}
                onEdit={openEdit}
                onSell={openSell}
                onList={setListing}
                onDelete={remove}
              />
            </div>
            </section>

            <Insights lots={lots} onOpen={openEdit} />
          </>
        )}

        <section className="about" aria-labelledby="about-title">
          <p className="eyebrow">The resale ledger</p>
          <h2 id="about-title">Every flip, priced before you list it</h2>
          <p>
            Flipsole is a resale ledger for sneakers, watches and clothing: part resale tracker, part
            reselling calculator. It keeps what you paid, what the marketplace takes and what
            shipping costs next to every item, so profit is worked out before you list rather than
            after the payout lands.
          </p>
          <div className="about__cols">
            <div>
              <h3>Track the money</h3>
              <p>
                Capital in stock, profit at ask, realized profit and return on sold items,
                recalculated as you go. No spreadsheet formulas to break.
              </p>
            </div>
            <div>
              <h3>Cross-list without double counting</h3>
              <p>
                Open a listing kit per item: a title and description shaped for the platform, the
                condition and size to pick, and the net after its fee. Paste it into eBay, StockX,
                GOAT, Depop, Grailed, Poshmark, Vinted or Chrono24 — one ledger entry stays behind.
              </p>
            </div>
            <div>
              <h3>Know the fee first</h3>
              <p>
                Eight <a href="/fees">marketplace fee calculators</a> show what each platform
                actually pays out, before you commit to a price — or compare all eight side by side
                in <a href="/compare">where to sell it</a>.
              </p>
            </div>
          </div>
          <p className="about__fine">
            Free, no account, and nothing leaves this browser: inventory is stored in local storage
            on this device, and the CSV exports are yours to keep.
          </p>
        </section>

        <footer className="site-foot">
          <div className="site-foot__links">
            <span>Fee calculators</span>
            <a href="/fees/ebay">eBay</a>
            <a href="/fees/stockx">StockX</a>
            <a href="/fees/chrono24">Chrono24</a>
            <a href="/fees/poshmark">Poshmark</a>
            <a href="/fees">All eight</a>
            <a href="/compare">Where to sell / buy</a>
          </div>
          <p className="site-foot__fine">
            Some marketplace links are affiliate links; Flipsole may earn a commission at no cost to
            you. Fee presets are starting points, not quotes — always check your own payout.
          </p>
          <div className="site-foot__meta">
            <a href="/privacy">Privacy</a>
            <a href="/terms">Terms</a>
            <a href="/disclosure">Affiliate disclosure</a>
            <button className="site-foot__erase" onClick={eraseAll}>
              Erase all data
            </button>
          </div>
        </footer>
      </main>

      {editor && (
        <LotEditor
          key={editor.nonce}
          lot={editor.lot}
          defaultCategory={editor.category}
          onSave={save}
          onClose={() => setEditor(null)}
        />
      )}

      {listing && (
        <ListingSheet lot={listing} onClose={() => setListing(null)} onMarkListed={markListed} />
      )}

      {undo && (
        <div className="toast" role="status">
          <span>Removed {undo.brand} {undo.model}</span>
          <button className="toast__btn" onClick={restore}>
            Undo
          </button>
        </div>
      )}
    </div>
  );
}

function lotValue(lot: Lot): number {
  const sale = lot.status === "sold" && lot.soldPrice != null ? lot.soldPrice : lot.askPrice;
  return sale - (sale * lot.feePct) / 100 - lot.shipCost - lot.purchasePrice;
}

function lotRate(lot: Lot): number {
  return lot.purchasePrice > 0 ? lotValue(lot) / lot.purchasePrice : 0;
}
