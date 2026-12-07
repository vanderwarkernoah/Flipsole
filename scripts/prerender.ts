/**
 * Prerenders every route after `vite build`.
 *
 * The app is a client-rendered SPA, so without this every URL shipped the same
 * shell: one generic title, no heading and no fee text until JavaScript ran.
 * Search engines that do not execute scripts saw an empty page for all of them.
 *
 * This step renders each page with react-dom/server, swaps the markup into a
 * copy of the built index.html and writes it to the path Cloudflare Pages
 * serves for that URL (/fees/ebay -> dist/fees/ebay.html, served as
 * /fees/ebay). The browser still boots the same bundle and takes over the
 * cleared container.
 */
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { renderToStaticMarkup } from "react-dom/server";
import { PRERENDER_PATHS, routeFor } from "../src/routes";
import { canonicalFor } from "../src/lib/meta";

const DIST = join(dirname(fileURLToPath(import.meta.url)), "..", "dist");

function esc(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

/** Replaces a meta tag's content, or adds the tag when the shell has none. */
function setMeta(html: string, attr: "name" | "property", key: string, value: string): string {
  const pattern = new RegExp(`(<meta ${attr}="${key}" content=")[^"]*(")`);
  if (pattern.test(html)) return html.replace(pattern, `$1${esc(value)}$2`);
  return html.replace("</head>", `    <meta ${attr}="${key}" content="${esc(value)}" />\n  </head>`);
}

const shell = await readFile(join(DIST, "index.html"), "utf8");
const written: string[] = [];

for (const path of PRERENDER_PATHS) {
  const route = routeFor(path);
  const markup = renderToStaticMarkup(route.element);

  let html = shell.replace(/<title>[^<]*<\/title>/, `<title>${esc(route.meta.title)}</title>`);
  html = setMeta(html, "name", "description", route.meta.description);
  html = setMeta(html, "property", "og:title", route.meta.title);
  html = setMeta(html, "property", "og:description", route.meta.description);
  html = setMeta(html, "name", "twitter:title", route.meta.title);
  html = setMeta(html, "name", "twitter:description", route.meta.description);
  html = html.replace(
    "</head>",
    `    <link rel="canonical" href="${canonicalFor(path)}" />\n  </head>`,
  );
  html = html.replace('<div id="root"></div>', `<div id="root">${markup}</div>`);

  // Flat files, not directory indexes: Pages serves /fees/ebay from
  // fees/ebay.html with a 200, whereas fees/ebay/index.html makes it 308 to
  // /fees/ebay/ — a redirect that then contradicts the no-slash canonical.
  const target = path === "/" ? join(DIST, "index.html") : join(DIST, `${path}.html`);
  await mkdir(dirname(target), { recursive: true });
  await writeFile(target, html, "utf8");
  written.push(`${path} (${markup.length} bytes of markup)`);
}

console.log(`Prerendered ${written.length} routes:`);
for (const line of written) console.log(`  ${line}`);
