import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import App from "./App";
import { FeeCalculatorPage, FeesIndex } from "./pages/Fees";
import { DisclosurePage, PrivacyPage, TermsPage } from "./pages/Legal";
import { LaunchPage } from "./pages/Launch";
import { feeMarketBySlug } from "./lib/fees";
import { initAnalytics } from "./lib/analytics";
import { SITE_URL } from "./lib/site";
import "./styles.css";

initAnalytics();

// Five page types, one bundle: the ledger at "/", the calculator index at
// "/fees", one page per marketplace at "/fees/<slug>", and the three legal
// pages. A static host needs to serve index.html for these paths (public/
// _redirects does that on Netlify and Cloudflare Pages); the service worker
// already falls back to the cached shell offline.
const path = window.location.pathname.replace(/\/+$/, "") || "/";
const feeMatch = /^\/fees(?:\/([a-z0-9-]+))?$/.exec(path);
const market = feeMatch?.[1] ? feeMarketBySlug(feeMatch[1]) : undefined;
const legal = /^\/(privacy|terms|disclosure)$/.exec(path)?.[1];
const isLaunch = path === "/launch";

// One canonical per route, set before render. Every page shares this HTML
// shell, so a static tag in index.html would point every route at "/".
const canonical = document.createElement("link");
canonical.rel = "canonical";
canonical.href = `${SITE_URL}${path === "/" ? "/" : path}`;
document.head.appendChild(canonical);

const page = isLaunch ? (
  <LaunchPage />
) : legal ? (
  legal === "privacy" ? (
    <PrivacyPage />
  ) : legal === "terms" ? (
    <TermsPage />
  ) : (
    <DisclosurePage />
  )
) : feeMatch ? (
  market ? (
    <FeeCalculatorPage market={market} />
  ) : (
    <FeesIndex />
  )
) : (
  <App />
);

createRoot(document.getElementById("root")!).render(<StrictMode>{page}</StrictMode>);

// Installed-app behaviour (offline shell, home-screen launch) in production builds only,
// so the dev server keeps its hot reload.
if (import.meta.env.PROD && "serviceWorker" in navigator) {
  window.addEventListener("load", () => {
    navigator.serviceWorker.register("/sw.js").catch(() => {
      // No offline support, but the site still works.
    });
  });
}
