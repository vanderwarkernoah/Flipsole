import { useEffect, useState } from "react";
import { useMeta } from "../lib/useMeta";

const KEY = "flipsole.launch.v1";

interface Step {
  id: string;
  title: string;
  body: string;
  href?: string;
  hrefLabel?: string;
  copy?: string;
  copyLabel?: string;
}

/**
 * The pre-launch checklist as clickable controls. Nothing here is required to
 * use the ledger; it exists so the launch steps are buttons instead of prose.
 */
const STEPS: Step[] = [
  {
    id: "deploy",
    title: "Put it online",
    body: "Fastest, and needs no repo: Workers & Pages → Create → Pages → Upload assets, then drag the dist folder in. Live in about a minute. If you would rather have automatic deploys, push this folder to GitHub first, then use Connect to Git with the build settings below.",
    href: "https://dash.cloudflare.com/?to=/:account/workers-and-pages",
    hrefLabel: "Open Cloudflare Pages",
    copy: "Build command: bun run build\nOutput directory: dist",
    copyLabel: "Copy build settings",
  },
  {
    id: "domain",
    title: "Confirm the domain is in this account",
    body: "You registered flipsole.com.de with Cloudflare, so this is already done — the zone is active with Cloudflare nameservers and there is nothing to change anywhere else. Just check it appears under your domains, then move on. (If a domain ever lives at another registrar, that is when you add a site and paste two nameservers.)",
    href: "https://dash.cloudflare.com/?to=/:account/domains/registrar",
    hrefLabel: "Open your domains",
  },
  {
    id: "attach",
    title: "Attach the domain",
    body: "In the Pages project: Custom domains → Set up a domain → flipsole.com.de. Because the DNS is already in this account it usually verifies in under a minute, and Cloudflare issues the certificate and turns on HTTPS by itself. Then open flipsole.com.de/fees/ebay in a fresh tab — if it loads, the rewrite is working.",
    href: "https://dash.cloudflare.com/?to=/:account/workers-and-pages",
    hrefLabel: "Open your Pages project",
  },
  {
    id: "analytics",
    title: "Turn analytics on",
    body: "In the Pages project, open Web Analytics and enable it. That single toggle is all the app needs — the event hooks are already in the code and stay silent until a provider exists.",
    href: "https://dash.cloudflare.com/?to=/:account/workers-and-pages",
    hrefLabel: "Open Web Analytics",
  },
  {
    id: "ebay",
    title: "Apply to eBay Partner Network",
    body: "Sign in with your existing personal eBay account — do not create a second one, eBay closes duplicates. Approval is usually hours. Fashion pays 4% of the sale, 24-hour cookie, $10 minimum payout. They review the site, so apply after it is live.",
    href: "https://partnernetwork.ebay.com/",
    hrefLabel: "Open eBay Partner Network",
  },
  {
    id: "chrono24",
    title: "Join the Chrono24 US programme in Awin",
    body: "Awin approved the publisher account (id 3179503), so this is now one click inside the platform rather than a new signup. Chrono24 US is advertiser 128225 and runs on Awin only. A 60-day cookie instead of 24 hours is the difference between getting paid and not on a sale that takes three weeks to close.",
    href: "https://ui.awin.com/user/affiliate-signup/join/merchant/128225",
    hrefLabel: "Join Chrono24 in Awin",
  },
  {
    id: "ids",
    title: "Only eBay's campaign id is left",
    body: "The Awin publisher id and Chrono24's merchant id are already wired in, so watch links started earning the day Chrono24 approves you — no rebuild needed. eBay is the last one: once Partner Network issues a campid, put it in AFFILIATE_IDS and every eBay button carries it.",
    copy: 'ebay: "YOUR_CAMPID",',
    copyLabel: "Copy the last line",
  },
  {
    id: "final",
    title: "Create the hello@ mailbox",
    body: "The legal pages now point at hello@flipsole.com.de, and the canonical URLs, link previews and sitemap all use the real domain. That mailbox has to exist or people who write to you get silence. Cloudflare Email Routing is free: Email → Email Routing → send hello@ to the inbox you already read.",
    href: "https://dash.cloudflare.com/?to=/:account/email/routing",
    hrefLabel: "Open Email Routing",
  },
];

export function LaunchPage() {
  useMeta(
    "Launch checklist — Flipsole",
    "The pre-launch steps as buttons: deploy, domain, analytics, affiliate programmes.",
  );

  const [done, setDone] = useState<string[]>([]);
  const [copied, setCopied] = useState<string | null>(null);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(KEY);
      const parsed: unknown = raw ? JSON.parse(raw) : [];
      if (Array.isArray(parsed)) setDone(parsed.filter((id): id is string => typeof id === "string"));
    } catch {
      // No saved progress; start fresh.
    }
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(KEY, JSON.stringify(done));
    } catch {
      // Progress just will not persist.
    }
  }, [done]);

  useEffect(() => {
    if (!copied) return;
    const timer = window.setTimeout(() => setCopied(null), 2000);
    return () => window.clearTimeout(timer);
  }, [copied]);

  function toggle(id: string) {
    setDone((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  }

  async function copy(text: string, id: string) {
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
    setCopied(id);
  }

  const progress = Math.round((done.length / STEPS.length) * 100);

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
            <span className="brand__tag">Launch</span>
          </span>
        </a>
        <a className="btn btn--primary" href="/">
          Open the ledger
        </a>
      </header>

      <main className="page">
        <section className="launch">
          <p className="eyebrow">Launch</p>
          <h1>Eight steps, in this order</h1>
          <p className="launch__lede">
            Nothing below is code. Each button opens the exact page you need. Tick a step when it is
            done — the progress bar is saved in this browser.
          </p>

          <div className="launch__meter">
            <div className="launch__track">
              <div className="launch__fill" style={{ width: `${progress}%` }} />
            </div>
            <p className="launch__count">
              {done.length} of {STEPS.length} done
              {done.length === STEPS.length ? " — that is a live product." : ""}
            </p>
          </div>

          <ol className="launch__list">
            {STEPS.map((step, i) => {
              const isDone = done.includes(step.id);
              return (
                <li key={step.id} className={`launch__step ${isDone ? "is-done" : ""}`}>
                  <button
                    className="launch__check"
                    onClick={() => toggle(step.id)}
                    aria-pressed={isDone}
                    aria-label={`Mark step ${i + 1} ${isDone ? "not done" : "done"}`}
                  >
                    {isDone ? "✓" : i + 1}
                  </button>
                  <div className="launch__body">
                    <h2>{step.title}</h2>
                    <p>{step.body}</p>
                    <div className="launch__actions">
                      {step.href && (
                        <a
                          className="btn btn--primary"
                          href={step.href}
                          target="_blank"
                          rel="noopener noreferrer"
                        >
                          {step.hrefLabel} ↗
                        </a>
                      )}
                      {step.copy && (
                        <button
                          className="btn btn--ghost"
                          onClick={() => copy(step.copy!, step.id)}
                        >
                          {copied === step.id ? "Copied ✓" : step.copyLabel}
                        </button>
                      )}
                    </div>
                  </div>
                </li>
              );
            })}
          </ol>

          <button className="launch__reset" onClick={() => setDone([])}>
            Reset progress
          </button>
        </section>
      </main>
    </div>
  );
}
