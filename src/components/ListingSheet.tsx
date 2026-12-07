import { useEffect, useMemo, useState } from "react";
import { listingTargetsFor, listingUrl } from "../lib/listings";
import {
  conditionFor,
  feeFor,
  guideFor,
  listingDescription,
  listingTitle,
} from "../lib/listingKit";
import { categoryMeta, money, netPayout, type Lot } from "../lib/lots";
import { track } from "../lib/analytics";

interface Props {
  lot: Lot;
  onClose: () => void;
  onMarkListed: (lot: Lot, marketplace: string, feePct: number) => void;
}

type CopyKind = "title" | "description";

async function writeClipboard(text: string): Promise<void> {
  try {
    await navigator.clipboard.writeText(text);
  } catch {
    const area = document.createElement("textarea");
    area.value = text;
    document.body.appendChild(area);
    area.select();
    document.execCommand("copy");
    area.remove();
  }
}

/**
 * The "list it" sheet. It used to be eight search links; now it builds the
 * listing itself — a title capped to the platform's limit, a description that
 * carries the condition and size, the condition option to pick, and the net
 * after that marketplace's fee — then opens the platform's real create-listing
 * form. Posting still happens on their site: each one requires your own
 * signed-in seller account, which a browser-only ledger cannot supply.
 */
export function ListingSheet({ lot, onClose, onMarkListed }: Props) {
  const targets = useMemo(() => listingTargetsFor(lot.category), [lot.category]);
  const [slug, setSlug] = useState(targets[0].slug);
  const guide = guideFor(slug);
  const [title, setTitle] = useState(() => listingTitle(lot, guideFor(targets[0].slug).titleLimit));
  const [body, setBody] = useState(() => listingDescription(lot, guideFor(targets[0].slug)));
  const [copied, setCopied] = useState<CopyKind | null>(null);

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

  useEffect(() => {
    if (!copied) return;
    const timer = window.setTimeout(() => setCopied(null), 2000);
    return () => window.clearTimeout(timer);
  }, [copied]);

  function pick(next: string) {
    const nextGuide = guideFor(next);
    setSlug(next);
    setTitle(listingTitle(lot, nextGuide.titleLimit));
    setBody(listingDescription(lot, nextGuide));
    setCopied(null);
    track("list_kit_marketplace", { marketplace: next });
  }

  async function copy(value: string, kind: CopyKind) {
    await writeClipboard(value);
    setCopied(kind);
    track("list_kit_copy", { marketplace: slug, kind });
  }

  const target = targets.find((t) => t.slug === slug) ?? targets[0];
  const fee = feeFor(slug);
  const ask = lot.askPrice;
  const net = netPayout(ask, fee, lot.shipCost);
  const profit = net - lot.purchasePrice;
  const meta = categoryMeta(lot.category);

  return (
    <div className="sheet" role="dialog" aria-modal="true" aria-labelledby="sheet-title">
      <button className="sheet__backdrop" aria-label="Close" onClick={onClose} />
      <div className="sheet__panel sheet__panel--wide">
        <header className="sheet__head">
          <div>
            <p className="eyebrow">Listing kit</p>
            <h2 id="sheet-title">
              {lot.brand} {lot.model}
            </h2>
            <p className="sheet__query">
              Ask {money(ask)} · you net {money(net)} on {guide.name}
            </p>
          </div>
          <button className="icon-btn" onClick={onClose} aria-label="Close">
            ✕
          </button>
        </header>

        <div className="kit__markets" role="group" aria-label="Marketplace">
          {targets.map((t) => (
            <button
              key={t.slug}
              className={`kit__market ${t.slug === slug ? "is-active" : ""}`}
              onClick={() => pick(t.slug)}
              aria-pressed={t.slug === slug}
            >
              {t.name}
            </button>
          ))}
        </div>

        {guide.titleLimit > 0 ? (
          <label className="kit__field">
            <span className="kit__label">
              Title
              <em>
                {title.length}/{guide.titleLimit}
              </em>
            </span>
            <textarea rows={2} value={title} onChange={(e) => setTitle(e.target.value)} />
            <button className="btn btn--ghost btn--small" onClick={() => copy(title, "title")}>
              {copied === "title" ? "Copied ✓" : "Copy title"}
            </button>
          </label>
        ) : (
          <p className="kit__note">
            {guide.name} files items by its own catalogue, so there is no title to paste — search it
            by style code or SKU, then pick your size.
          </p>
        )}

        <label className="kit__field">
          <span className="kit__label">Description</span>
          <textarea rows={7} value={body} onChange={(e) => setBody(e.target.value)} />
          <button className="btn btn--ghost btn--small" onClick={() => copy(body, "description")}>
            {copied === "description" ? "Copied ✓" : "Copy description"}
          </button>
        </label>

        <div className="kit__facts">
          <div>
            <span>Condition</span>
            <b>{conditionFor(guide, lot)}</b>
          </div>
          <div>
            <span>{meta.sizeLabel}</span>
            <b>{lot.size ? (lot.category === "watches" ? `${lot.size}mm` : lot.size) : "—"}</b>
          </div>
          <div>
            <span>Profit after fee</span>
            <b className={profit >= 0 ? "good" : "bad"}>{money(profit)}</b>
          </div>
        </div>

        <ul className="kit__steps">
          {guide.steps.map((step) => (
            <li key={step}>{step}</li>
          ))}
        </ul>

        <a
          className="kit__search"
          href={listingUrl(target, lot)}
          target="_blank"
          rel="sponsored nofollow noopener noreferrer"
          onClick={() => track("list_search", { marketplace: slug })}
        >
          Not sure on price? See what {guide.name} has it for ↗
        </a>

        <div className="sheet__actions kit__actions">
          <button className="btn btn--ghost" onClick={onClose}>
            Close
          </button>
          <a
            className="btn btn--primary"
            href={guide.sellUrl}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => track("list_kit_open", { marketplace: slug })}
          >
            Open {guide.name} listing ↗
          </a>
        </div>

        <button className="link kit__mark" onClick={() => onMarkListed(lot, guide.name, fee)}>
          I listed it — mark as listed on {guide.name}
        </button>

        <p className="sheet__fine">
          Flipsole cannot post the listing for you: every marketplace needs your own signed-in
          seller account. The kit fills what you would otherwise retype, and one ledger entry stays
          correct however many places you list.
        </p>
      </div>
    </div>
  );
}
