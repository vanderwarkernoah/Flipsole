import type { ReactNode } from "react";
import { useMeta } from "../lib/useMeta";
import { CONTACT_EMAIL } from "../lib/site";

const CONTACT = CONTACT_EMAIL;
const EFFECTIVE = "December 7, 2026";

function LegalShell({ children }: { children: ReactNode }) {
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
          Open the ledger
        </a>
      </header>

      <main className="page">
        <article className="legal">{children}</article>
        <nav className="legal__links" aria-label="Legal">
          <a href="/privacy">Privacy</a>
          <a href="/terms">Terms</a>
          <a href="/disclosure">Affiliate disclosure</a>
          <a href="/fees">Fee calculators</a>
        </nav>
      </main>
    </div>
  );
}

export function PrivacyPage() {
  useMeta(
    "Privacy — Flipsole",
    "What Flipsole stores in your browser, what leaves your device, and what it never does with your data.",
  );

  return (
    <LegalShell>
      <p className="legal__meta">Effective {EFFECTIVE}</p>
      <h1>Privacy</h1>
      <p>
        Flipsole is a ledger that runs in your browser. The short version: your inventory stays on
        your device, and there is nothing to sign up for.
      </p>

      <h2>What is stored, and where</h2>
      <p>
        Every item you add — brand, model, colourway, size, what you paid, purchase date, asking and
        sold prices, fee percentage, shipping, notes — is saved in your browser's local storage
        under the key <code>flipsole.lots.v1</code>.
      </p>
      <p>
        That data is not uploaded anywhere. There is no account, no server copy, and no sync between
        devices. If you open Flipsole in a different browser, or on your phone, you start with an
        empty ledger.
      </p>

      <h2>What leaves your device</h2>
      <ul>
        <li>
          <b>Aggregate usage counts</b>, if analytics is enabled: page views and event names such as
          "item added" or "CSV downloaded". These never include an item's brand, model or price.
        </li>
        <li>
          <b>Marketplace visits.</b> When you choose an item and open a marketplace link, you leave
          Flipsole and that site's own privacy policy applies. It may set cookies, including a
          cookie that credits Flipsole for the referral.
        </li>
      </ul>

      <h2>Cookies</h2>
      <p>
        Flipsole sets no cookies of its own and runs no advertising trackers. The analytics provider,
        if enabled, and the marketplaces you visit may set their own.
      </p>

      <h2>What Flipsole does not do</h2>
      <ul>
        <li>No selling, renting or sharing of personal data.</li>
        <li>No advertising profiles, no cross-site tracking pixels, no data brokers.</li>
        <li>No email address required to use any part of the app.</li>
      </ul>

      <h2>Your control over the data</h2>
      <p>
        The footer of the ledger has an <b>Erase all data</b> button that deletes every item from this
        browser immediately. Clearing this site's data in your browser settings does the same thing.
        Because there is no server copy, deletion is complete — there is no backup to request.
      </p>

      <h2>Children</h2>
      <p>Flipsole is not directed at children under 13 and does not knowingly collect their data.</p>

      <h2>Changes</h2>
      <p>
        If this policy changes in a way that affects what is stored or sent, the effective date above
        changes with it.
      </p>

      <h2>Contact</h2>
      <p>Questions about any of this: {CONTACT}.</p>
    </LegalShell>
  );
}

export function TermsPage() {
  useMeta(
    "Terms — Flipsole",
    "The terms for using Flipsole: estimates, no warranty, and what the fee and profit figures do and do not mean.",
  );

  return (
    <LegalShell>
      <p className="legal__meta">Effective {EFFECTIVE}</p>
      <h1>Terms</h1>

      <h2>The estimates are estimates</h2>
      <p>
        Flipsole calculates profit, fees, break-even and return from numbers you enter, using
        marketplace fee percentages that are starting points. Platforms change their rates, charge
        category-specific fees, and your account may have terms that differ. Shipping estimates and
        tax summaries are likewise approximations.
      </p>
      <p>
        Nothing here is a quote, an offer, tax advice or financial advice. Check your actual payout
        and your own tax obligations before you rely on a number.
      </p>

      <h2>Your data is yours</h2>
      <p>
        Flipsole does not claim any rights over the inventory you enter. It is stored in your browser
        and never sent to us. That also means it is your responsibility to keep it: export a CSV if
        the numbers matter, because clearing your browser data deletes the ledger permanently.
      </p>

      <h2>No warranty</h2>
      <p>
        Flipsole is provided "as is", without warranties of any kind. It may be unavailable, may
        contain errors, and may change or be discontinued. You use it at your own risk.
      </p>

      <h2>Limitation of liability</h2>
      <p>
        To the extent permitted by law, Flipsole is not liable for lost profits, lost data, or any
        indirect or consequential loss arising from use of the app or reliance on a figure it
        produced.
      </p>

      <h2>Marketplace names</h2>
      <p>
        eBay, StockX, GOAT, Grailed, Chrono24, Poshmark, Depop and Vinted are trademarks of their
        owners. Flipsole is independent and not affiliated with, endorsed by, or sponsored by any of
        them. Some links earn a commission — see the <a href="/disclosure">affiliate disclosure</a>.
      </p>

      <h2>Changes</h2>
      <p>Continued use after a change to these terms means you accept the updated version.</p>

      <h2>Contact</h2>
      <p>{CONTACT}</p>
    </LegalShell>
  );
}

export function DisclosurePage() {
  useMeta(
    "Affiliate disclosure — Flipsole",
    "Flipsole earns a commission on some marketplace links. Here is exactly which ones, and what it does not affect.",
  );

  return (
    <LegalShell>
      <p className="legal__meta">Effective {EFFECTIVE}</p>
      <h1>Affiliate disclosure</h1>

      <p>
        Some links from Flipsole to a marketplace are affiliate links. If you click one and buy
        something, that marketplace may pay Flipsole a commission. The price you pay is the same
        either way, and the commission does not change which marketplaces appear or how they rank.
      </p>

      <h2>Where these links appear</h2>
      <ul>
        <li>
          The <b>List</b> action on an item opens a search on the marketplaces that fit that category.
        </li>
        <li>
          Where a marketplace programme provides one, that link carries a tracking parameter
          identifying Flipsole as the referrer.
        </li>
      </ul>

      <h2>What is not paid for</h2>
      <p>
        No marketplace pays to be included in the fee comparison or the calculator presets, and no
        marketplace has reviewed or approved the fee figures shown. Those are ours, they are
        editable, and they may be out of date.
      </p>

      <h2>Programmes</h2>
      <p>
        Flipsole participates in the eBay Partner Network and may join further marketplace affiliate
        programmes, including Chrono24 through the Awin network. Each programme has its own terms,
        which govern any commission earned.
      </p>

      <p>
        If you would rather not use an affiliate link, you can search the marketplace directly — the
        item details are right there in your ledger.
      </p>

      <h2>Contact</h2>
      <p>{CONTACT}</p>
    </LegalShell>
  );
}
