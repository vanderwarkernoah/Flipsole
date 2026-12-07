import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { routeFor } from "./routes";
import { canonicalFor } from "./lib/meta";
import { initAnalytics } from "./lib/analytics";
import "./styles.css";

initAnalytics();

const route = routeFor(window.location.pathname);

// One canonical per route. Reused when this page arrived prerendered, so the
// document never ends up carrying two.
let canonical = document.querySelector<HTMLLinkElement>('link[rel="canonical"]');
if (!canonical) {
  canonical = document.createElement("link");
  canonical.rel = "canonical";
  document.head.appendChild(canonical);
}
canonical.href = canonicalFor(route.path);

const container = document.getElementById("root")!;
// Built pages ship prerendered markup for crawlers; clear it so React mounts
// onto an empty node instead of hydrating markup whose state lives in
// localStorage.
container.replaceChildren();
createRoot(container).render(<StrictMode>{route.element}</StrictMode>);

// Installed-app behaviour (offline shell, home-screen launch) in production builds only,
// so the dev server keeps its hot reload.
if (import.meta.env.PROD && "serviceWorker" in navigator) {
  window.addEventListener("load", () => {
    navigator.serviceWorker.register("/sw.js").catch(() => {
      // No offline support, but the site still works.
    });
  });
}
