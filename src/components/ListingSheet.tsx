import { useEffect } from "react";
import { listingQuery, listingTargetsFor, listingUrl } from "../lib/listings";
import type { Lot } from "../lib/lots";
import { track } from "../lib/analytics";

interface Props {
  lot: Lot;
  onClose: () => void;
}

/**
 * The "where do I list this" sheet. Search links carry the item's brand, model
 * and colourway so the click lands somewhere it can actually sell.
 */
export function ListingSheet({ lot, onClose }: Props) {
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

  const targets = listingTargetsFor(lot.category);

  return (
    <div className="sheet" role="dialog" aria-modal="true" aria-labelledby="sheet-title">
      <button className="sheet__backdrop" aria-label="Close" onClick={onClose} />
      <div className="sheet__panel">
        <header className="sheet__head">
          <div>
            <p className="eyebrow">List it</p>
            <h2 id="sheet-title">
              {lot.brand} {lot.model}
            </h2>
            <p className="sheet__query">Search “{listingQuery(lot)}” on…</p>
          </div>
          <button className="icon-btn" onClick={onClose} aria-label="Close">
            ✕
          </button>
        </header>

        <ul className="sheet__list">
          {targets.map((target) => (
            <li key={target.slug}>
              <a
                href={listingUrl(target, lot)}
                target="_blank"
                rel="sponsored nofollow noopener noreferrer"
                onClick={() => track("list_click", { marketplace: target.slug })}
              >
                <span>{target.name}</span>
                <span className="sheet__go">Search ↗</span>
              </a>
            </li>
          ))}
        </ul>

        <p className="sheet__fine">
          Opens in a new tab. Some of these links are affiliate links, which may earn Flipsole a
          commission — they never change what you pay.
        </p>

        <div className="sheet__actions">
          <button className="btn btn--ghost" onClick={onClose}>
            Close
          </button>
        </div>
      </div>
    </div>
  );
}
