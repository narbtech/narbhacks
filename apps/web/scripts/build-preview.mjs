// Builds the serverless preview:
//   dist-preview/gunsemble.html + app.js + c/*.js   page fragment for a hosted private page
//   dist-preview/site/index.html + app.js + c/*.js  the same as a folder for any static host
//   dist-preview/Gunsemble.html                     the same again as ONE file to send to someone
//
//   pnpm --filter web-app preview:bundle
//
// The HTML holds the compiled stylesheet. The hosted page and the site load
// app.js as an ES module, which pulls in code-split chunks from c/ (pages,
// 3D platforms, the catalog), so the first screen only downloads what it
// shows. Gunsemble.html is a separate build with everything inlined in one
// classic script, so it opens from disk and works offline. Serve the site
// from any static host (or publish the files as a private page) to demo
// Gunsemble without a domain, a server or any API key. ES modules are not
// loaded from file:// by browsers, so the site folder needs a web server;
// Gunsemble.html is the file to double-click.
import { createHash } from "node:crypto";
import { copyFile, mkdir, readFile, rm, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { gzipSync } from "node:zlib";
import tailwind from "@tailwindcss/postcss";
import { build } from "esbuild";
import postcss from "postcss";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const out = path.join(root, "dist-preview");
await mkdir(out, { recursive: true });

const common = {
  entryPoints: [path.join(root, "src/gunsemble/preview/entry.tsx")],
  bundle: true,
  minify: true,
  target: "es2020",
  jsx: "automatic",
  define: { "process.env.NODE_ENV": '"production"' },
  alias: { "@": path.join(root, "src") },
  legalComments: "none",
  logLevel: "warning",
  metafile: true,
};

const posix = (p) => p.split(path.sep).join("/");

// Hosted page and site: ES modules, code split. Chunk names carry a content
// hash, so a changed chunk is never served stale from a cache.
await rm(path.join(out, "c"), { recursive: true, force: true });
const js = await build({
  ...common,
  format: "esm",
  splitting: true,
  outdir: out,
  entryNames: "app",
  chunkNames: "c/[name]-[hash]",
});
const outputs = Object.entries(js.metafile.outputs)
  .filter(([file]) => file.endsWith(".js"))
  .map(([file, o]) => ({
    rel: posix(path.relative(out, path.resolve(root, file))),
    bytes: o.bytes,
    imports: o.imports,
    entry: Boolean(o.entryPoint),
  }));
const appOut = outputs.find((o) => o.rel === "app.js");
if (!appOut) throw new Error("the build produced no entry file");
const byRel = new Map(outputs.map((o) => [o.rel, o]));
/** What the browser must fetch before app.js can run: its static imports, followed down. */
const firstLoad = new Set([appOut.rel]);
for (const rel of firstLoad)
  for (const imp of byRel.get(rel)?.imports ?? []) {
    if (imp.kind !== "import-statement") continue;
    const r = posix(path.relative(out, path.resolve(root, imp.path)));
    if (byRel.has(r)) firstLoad.add(r);
  }
const preloads = [...firstLoad]
  .filter((r) => r !== appOut.rel)
  .map((r) => `<link rel="modulepreload" href="${r}">`)
  .join("\n");

// The single file: the same application as one classic script with every
// chunk inlined, so it needs nothing else and runs from disk.
const iife = await build({
  ...common,
  format: "iife",
  write: false,
  outfile: path.join(out, "app.iife.js"),
});
const appSource = iife.outputFiles[0].text;

const cssPath = path.join(root, "src/gunsemble/styles/gunsemble.css");
const css = await postcss([tailwind({ optimize: { minify: true } })]).process(
  await readFile(cssPath, "utf8"),
  { from: cssPath }
);

// Only the weights the screens use: Inter for reading, Saira for headings and
// figures, JetBrains Mono for part numbers.
const FONTS =
  "https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600&family=JetBrains+Mono:wght@400;500&family=Saira:wght@400;500;600&display=swap";

/** The page's head content and mount point, without the script. */
const headPart = (extra) => `<title>Gunsemble</title>
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="${FONTS}">
${extra}<style>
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
`;
const MOUNT = `<div id="gunsemble" class="gs-root"><p class="boot">Loading Gunsemble</p></div>
`;
const MODULE_TAG = '<script type="module" src="app.js"></script>\n';

const html = `${headPart(preloads ? `${preloads}\n` : "")}${MOUNT}${MODULE_TAG}`;
await writeFile(path.join(out, "gunsemble.html"), html);

// The same page as a complete document: a folder that drops onto any static host.
const head = headPart(preloads ? `${preloads}\n` : "");
const site = path.join(out, "site");
await rm(path.join(site, "c"), { recursive: true, force: true });
await mkdir(path.join(site, "c"), { recursive: true });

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

// Copy the application files next to the site's page.
for (const o of outputs)
  await copyFile(path.join(out, o.rel), path.join(site, o.rel));

// Cache name follows the bundle, so a new build replaces the old cache.
const versionHash = createHash("sha256");
for (const o of outputs.map((x) => x.rel).sort())
  versionHash.update(await readFile(path.join(out, o)));
const version = versionHash.digest("hex").slice(0, 12);
// The shell and what the first screen needs are cached up front; every other
// chunk is cached the first time it is fetched (a platform, the dashboard).
const precache = [
  "./",
  "index.html",
  ...firstLoad,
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
${MOUNT}${MODULE_TAG}${registerSw}</body>
</html>
`
);

// One file to hand to someone: the same document with the application inside
// it, so it opens with a double-click and nothing else has to travel with it.
// The install tags, the preloads and the service worker are left out: they
// need separate files and an https address.
if (appSource.includes("<!--"))
  throw new Error(
    'the single-file script contains "<!--", which is not safe inside an inline script'
  );
const singleScript = `<script>\n${appSource.replace(/<\/script/gi, "<\\/script")}\n</script>\n`;
const single = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<style>body{margin:0}img{max-width:100%}[hidden]{display:none!important}</style>
${headPart("")}</head>
<body>
${MOUNT}${
  // a function, so "$" sequences in the script are not read as patterns
  singleScript
}</body>
</html>
`;
await writeFile(path.join(out, "Gunsemble.html"), single);

const kb = (n) => `${(n / 1024).toFixed(0)} KB`;
const total = outputs.reduce((n, o) => n + o.bytes, 0);

/** A screen's first load: the files it needs before it can run, followed through static imports only. */
async function firstView(startRels) {
  const seen = new Set(startRels);
  for (const rel of seen)
    for (const imp of byRel.get(rel)?.imports ?? []) {
      if (imp.kind !== "import-statement") continue;
      const r = posix(path.relative(out, path.resolve(root, imp.path)));
      if (byRel.has(r)) seen.add(r);
    }
  let min = 0;
  let gz = 0;
  for (const rel of seen) {
    const buf = await readFile(path.join(out, rel));
    min += buf.length;
    gz += gzipSync(buf).length;
  }
  return `${seen.size} files, ${kb(min)} min, ${kb(gz)} gzip`;
}
const chunkOf = (name) =>
  outputs.find((o) => o.rel.startsWith(`c/${name}-`))?.rel;
const landing = chunkOf("LandingPage");
const configurator = chunkOf("ConfiguratorPage");
console.log(
  `dist-preview: ${outputs.length} script files, ${kb(total)} in all, gunsemble.html ${kb(html.length)} (css ${kb(css.css.length)}), Gunsemble.html ${kb(Buffer.byteLength(single))} (one file)`
);
console.log(
  `  shell (app.js and static imports): ${await firstView([appOut.rel])}`
);
if (landing)
  console.log(
    `  landing page before its 3D hero: ${await firstView([appOut.rel, landing])}`
  );
if (configurator)
  console.log(
    `  configurator before its 3D scene: ${await firstView([appOut.rel, configurator])}`
  );
