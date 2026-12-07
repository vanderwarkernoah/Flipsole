import type { ReactElement } from "react";
import App from "./App";
import { FeeCalculatorPage, FeesIndex } from "./pages/Fees";
import { ComparePage } from "./pages/Compare";
import { DisclosurePage, PrivacyPage, TermsPage } from "./pages/Legal";
import { LaunchPage } from "./pages/Launch";
import { FEES, feeMarketBySlug } from "./lib/fees";
import { PAGE_META, feeMeta, type PageMeta } from "./lib/meta";

export interface Route {
  /** Normalised path, no trailing slash except for the home page. */
  path: string;
  element: ReactElement;
  meta: PageMeta;
}

/**
 * The whole site is six page types: the ledger, the calculator index, one page
 * per marketplace, three legal pages and the private launch checklist. The
 * browser and the prerender script both go through this one function, so a new
 * route only has to be added once.
 */
export function routeFor(pathname: string): Route {
  const path = pathname.replace(/\/+$/, "") || "/";
  const feeMatch = /^\/fees(?:\/([a-z0-9-]+))?$/.exec(path);
  const market = feeMatch?.[1] ? feeMarketBySlug(feeMatch[1]) : undefined;

  if (path === "/launch") {
    return { path, element: <LaunchPage />, meta: PAGE_META.launch };
  }
  if (path === "/privacy") {
    return { path, element: <PrivacyPage />, meta: PAGE_META.privacy };
  }
  if (path === "/terms") {
    return { path, element: <TermsPage />, meta: PAGE_META.terms };
  }
  if (path === "/disclosure") {
    return { path, element: <DisclosurePage />, meta: PAGE_META.disclosure };
  }
  if (path === "/compare") {
    return { path, element: <ComparePage />, meta: PAGE_META.compare };
  }
  if (market) {
    return { path, element: <FeeCalculatorPage market={market} />, meta: feeMeta(market) };
  }
  if (feeMatch) {
    return { path, element: <FeesIndex />, meta: PAGE_META.fees };
  }
  return { path, element: <App />, meta: PAGE_META.home };
}

/** Every URL that is prerendered to its own HTML file. */
export const PRERENDER_PATHS: string[] = [
  "/",
  "/fees",
  "/compare",
  ...FEES.map((market) => `/fees/${market.slug}`),
  "/privacy",
  "/terms",
  "/disclosure",
  "/launch",
];
