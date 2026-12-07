/**
 * Analytics, deliberately thin.
 *
 * Nothing loads and nothing is sent unless a provider is configured, so the app
 * works the same on a laptop with no network. Two ways to switch it on:
 *
 *  1. Cloudflare Pages: turn on Web Analytics in the dashboard. Cloudflare
 *     injects its own beacon at the edge; you do not need a token here.
 *  2. Anywhere else: set VITE_CF_BEACON to a Cloudflare Web Analytics token at
 *     build time and the beacon is added below.
 *
 * Events carry a name and a few coarse properties — never a brand, model, price
 * or anything that identifies an item in someone's ledger.
 */

type Props = Record<string, string | number | boolean>;

interface TrackableWindow extends Window {
  plausible?: (name: string, options?: { props?: Props }) => void;
  gtag?: (...args: unknown[]) => void;
}

/** Queue used when a provider script has not finished loading yet. */
const pending: { name: string; props: Props }[] = [];
let ready = false;

function flush(w: TrackableWindow) {
  if (typeof w.plausible !== "function" && typeof w.gtag !== "function") return;
  ready = true;
  while (pending.length) {
    const event = pending.shift()!;
    send(w, event.name, event.props);
  }
}

function send(w: TrackableWindow, name: string, props: Props) {
  if (typeof w.plausible === "function") {
    w.plausible(name, { props });
    return;
  }
  if (typeof w.gtag === "function") {
    w.gtag("event", name, props);
  }
}

export function track(name: string, props: Props = {}): void {
  if (typeof window === "undefined") return;
  const w = window as TrackableWindow;
  if (!ready) {
    flush(w);
    if (!ready) {
      pending.push({ name, props });
      return;
    }
  }
  send(w, name, props);
}

/** Adds the Cloudflare Web Analytics beacon when a token was built in. */
export function initAnalytics(): void {
  const token = import.meta.env.VITE_CF_BEACON as string | undefined;
  if (!token || typeof document === "undefined") return;
  if (document.querySelector("script[data-cf-beacon]")) return;

  const script = document.createElement("script");
  script.defer = true;
  script.src = "https://static.cloudflareinsights.com/beacon.min.js";
  script.setAttribute("data-cf-beacon", JSON.stringify({ token }));
  document.head.appendChild(script);
}
