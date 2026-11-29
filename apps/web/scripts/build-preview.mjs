// Builds the serverless preview:
//   dist-preview/gunsemble.html + app.js   page fragment for a hosted private page
//   dist-preview/site/index.html + app.js  the same as a folder that opens from disk
//   dist-preview/Gunsemble.html            the same again as ONE file to send to someone
//
//   pnpm --filter web-app preview:bundle
//
// The HTML holds the compiled stylesheet; app.js holds the whole application.
// Open the HTML from any static host (or publish the pair as a private page)
// to demo Gunsemble without a domain, a server or any API key.
import { createHash } from "node:crypto";
import { copyFile, mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import tailwind from "@tailwindcss/postcss";
import { build } from "esbuild";
import postcss from "postcss";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const out = path.join(root, "dist-preview");
await mkdir(out, { recursive: true });

const js = await build({
  entryPoints: [path.join(root, "src/gunsemble/preview/entry.tsx")],
  bundle: true,
  minify: true,
  format: "iife",
  target: "es2020",
  jsx: "automatic",
  outfile: path.join(out, "app.js"),
  define: { "process.env.NODE_ENV": '"production"' },
  alias: { "@": path.join(root, "src") },
  legalComments: "none",
  logLevel: "warning",
  metafile: true,
});

const cssPath = path.join(root, "src/gunsemble/styles/gunsemble.css");
const css = await postcss([tailwind({ optimize: { minify: true } })]).process(
  await readFile(cssPath, "utf8"),
  { from: cssPath }
);

const FONTS =
  "https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=JetBrains+Mono:wght@400;500&family=Saira:wght@400;500;600;700&display=swap";

const html = `<title>Gunsemble</title>
<link rel="stylesheet" href="${FONTS}">
<style>
/* Layout: one application, three screens (home, configurator, dashboard), switched by URL hash. */
:root {
  color-scheme: dark;
  /* colour: graphite workspace, cool grey text, one electric-blue accent */
  --page-bg: #06080b;
  --page-text: #e6ebf2;
  --page-dim: #8a97a8;
  --page-accent: #2e9bff;
  /* type: Saira for display and figures, Inter for reading, JetBrains Mono for data */
  --font-saira: "Saira";
  --font-inter: "Inter";
  --font-jetbrains: "JetBrains Mono";
}
html, body { height: 100%; }
body { background: var(--page-bg); color: var(--page-text); }
#gunsemble { min-height: 100%; }
.boot {
  display: grid;
  place-items: center;
  min-height: 60vh;
  margin: 0;
  padding: 0 16px;
  font: 600 13px/1 "Saira", "Arial Narrow", system-ui, sans-serif;
  letter-spacing: 0.16em;
  text-transform: uppercase;
  color: var(--page-dim);
}
</style>
<style>
${css.css}
</style>
<div id="gunsemble" class="gs-root"><p class="boot">Loading Gunsemble</p></div>
<script src="app.js"></script>
`;
await writeFile(path.join(out, "gunsemble.html"), html);

// The same page as a complete document: a folder that opens straight from
// disk (double-click index.html) or drops onto any static host.
const [head, body] = html.split('<div id="gunsemble"');
const site = path.join(out, "site");
await mkdir(site, { recursive: true });

// Installable as an app (https hosts only; a file:// open ignores all of this).
// Colours are the app's darkest surface (--page-bg above).
const SURFACE = "#06080b";
const ICONS = [
  "icon-192.png",
  "icon-512.png",
  "icon-maskable-512.png",
  "apple-touch-icon.png",
];
for (const name of ICONS)
  await copyFile(path.join(root, "scripts/pwa", name), path.join(site, name));
await writeFile(
  path.join(site, "manifest.webmanifest"),
  `${JSON.stringify(
    {
      name: "Gunsemble",
      short_name: "Gunsemble",
      description:
        "Build a firearm part by part in 3D and see what fits before you buy.",
      start_url: "./",
      scope: "./",
      display: "standalone",
      orientation: "any",
      background_color: SURFACE,
      theme_color: SURFACE,
      icons: [
        {
          src: "icon-192.png",
          sizes: "192x192",
          type: "image/png",
          purpose: "any",
        },
        {
          src: "icon-512.png",
          sizes: "512x512",
          type: "image/png",
          purpose: "any",
        },
        {
          src: "icon-maskable-512.png",
          sizes: "512x512",
          type: "image/png",
          purpose: "maskable",
        },
      ],
    },
    null,
    2
  )}\n`
);

// Cache name follows the bundle, so a new build replaces the old cache.
const version = createHash("sha256")
  .update(await readFile(path.join(out, "app.js")))
  .digest("hex")
  .slice(0, 12);
const precache = [
  "./",
  "index.html",
  "app.js",
  "manifest.webmanifest",
  ...ICONS,
];
await writeFile(
  path.join(site, "sw.js"),
  `// Gunsemble offline shell. Cache-first, refreshed in the background.
const CACHE = "gunsemble-${version}";
const FILES = ${JSON.stringify(precache)};
self.addEventListener("install", (event) => {
  event.waitUntil(
    caches
      .open(CACHE)
      .then((cache) => cache.addAll(FILES))
      .then(() => self.skipWaiting())
  );
});
self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k)))
      )
      .then(() => self.clients.claim())
  );
});
self.addEventListener("fetch", (event) => {
  const req = event.request;
  const url = new URL(req.url);
  if (req.method !== "GET" || url.origin !== self.location.origin) return;
  event.respondWith(
    caches.open(CACHE).then(async (cache) => {
      const hit = await cache.match(req, { ignoreSearch: true });
      const refresh = fetch(req)
        .then((res) => {
          if (res.ok) cache.put(req, res.clone());
          return res;
        })
        .catch(() => null);
      if (hit) {
        event.waitUntil(refresh);
        return hit;
      }
      const res = await refresh;
      if (res) return res;
      if (req.mode === "navigate") {
        const shell = await cache.match("index.html");
        if (shell) return shell;
      }
      return Response.error();
    })
  );
});
`
);

const installHead = `<link rel="manifest" href="manifest.webmanifest">
<link rel="apple-touch-icon" href="apple-touch-icon.png">
<meta name="theme-color" content="${SURFACE}">
<meta name="apple-mobile-web-app-capable" content="yes">
<meta name="mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-title" content="Gunsemble">
<meta name="apple-mobile-web-app-status-bar-style" content="black-translucent">
`;
const registerSw = `<script>
try {
  var h = location.hostname;
  if ("serviceWorker" in navigator && (location.protocol === "https:" || h === "localhost" || h === "127.0.0.1")) {
    window.addEventListener("load", function () {
      navigator.serviceWorker.register("sw.js").catch(function () {});
    });
  }
} catch (e) {}
</script>
`;
await writeFile(
  path.join(site, "index.html"),
  `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
${installHead}<style>body{margin:0}img{max-width:100%}[hidden]{display:none!important}</style>
${head}</head>
<body>
<div id="gunsemble"${body}${registerSw}</body>
</html>
`
);
await copyFile(path.join(out, "app.js"), path.join(site, "app.js"));

// One file to hand to someone: the same document with the application inside
// it, so it opens with a double-click and nothing else has to travel with it.
// The install tags and the service worker are left out: they need separate
// files and an https address.
const appSource = await readFile(path.join(out, "app.js"), "utf8");
if (appSource.includes("<!--"))
  throw new Error(
    'app.js contains "<!--", which is not safe inside an inline script'
  );
const scriptTag = '<script src="app.js"></script>';
if (!body.includes(scriptTag))
  throw new Error(
    "the page no longer loads app.js the way the single file expects"
  );
const inlined = body.replace(
  scriptTag,
  // a function, so "$" sequences in the script are not read as patterns
  () => `<script>\n${appSource.replace(/<\/script/gi, "<\\/script")}\n</script>`
);
const single = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<style>body{margin:0}img{max-width:100%}[hidden]{display:none!important}</style>
${head}</head>
<body>
<div id="gunsemble"${inlined}</body>
</html>
`;
await writeFile(path.join(out, "Gunsemble.html"), single);

const kb = (n) => `${(n / 1024).toFixed(0)} KB`;
const appBytes = Object.values(js.metafile.outputs)[0].bytes;
console.log(
  `dist-preview/app.js ${kb(appBytes)}, gunsemble.html ${kb(html.length)} (css ${kb(css.css.length)}), Gunsemble.html ${kb(Buffer.byteLength(single))} (one file)`
);
