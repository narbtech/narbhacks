// Builds the logo studio.
//
//   node build.mjs          dist/index.html (page fragment for a hosted private page)
//                           dist/standalone.html (the same as a complete document)
//                           dist/app.js
//   node build.mjs sheet    dist/sheet.html: designers' contact sheet, every category
//   node build.mjs sheet b  dist/sheet-b.html: one category only
import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { build } from "esbuild";

const root = path.dirname(fileURLToPath(import.meta.url));
const out = path.join(root, "dist");
await mkdir(out, { recursive: true });
const sheet = process.argv[2] === "sheet";
// "node build.mjs sheet b" compiles only that category, so one designer's
// half-written file cannot break another designer's sheet
const cat = sheet ? (process.argv[3] ?? "").toLowerCase() : "";
const name = sheet ? (cat ? `sheet-${cat}` : "sheet") : "app";
const sheetEntry = cat
  ? `import { CATEGORY_${cat.toUpperCase()} as LIST } from "./src/logos/category-${cat}";
import { mountSheet } from "./src/sheet";
mountSheet(LIST);`
  : `import { CONCEPTS } from "./src/logos";
import { mountSheet } from "./src/sheet";
mountSheet(CONCEPTS);`;

const result = await build({
  ...(sheet
    ? { stdin: { contents: sheetEntry, resolveDir: root, loader: "tsx" } }
    : { entryPoints: [path.join(root, "src/main.tsx")] }),
  bundle: true,
  minify: !sheet,
  format: "iife",
  target: "es2020",
  jsx: "automatic",
  outfile: path.join(out, `${name}.js`),
  define: { "process.env.NODE_ENV": sheet ? '"development"' : '"production"' },
  legalComments: "none",
  logLevel: "warning",
  metafile: true,
});
const bytes = Object.values(result.metafile.outputs)[0].bytes;

if (sheet) {
  await writeFile(
    path.join(out, `${name}.html`),
    `<!doctype html><html><head><meta charset="utf-8"><title>Logo sheet</title><style>body{margin:0;background:#06080b}</style></head><body><div id="root"></div><script src="${name}.js"></script></body></html>\n`
  );
  console.log(`dist/${name}.html (${(bytes / 1024).toFixed(0)} KB script)`);
} else {
  const css = await readFile(path.join(root, "src/app/styles.css"), "utf8");
  const head = await readFile(path.join(root, "src/app/head.html"), "utf8").catch(() => "<title>Gunsemble Logo Studio</title>\n");
  const page = `${head}<style>\n${css}\n</style>\n<div id="root"></div>\n<script src="app.js"></script>\n`;
  await writeFile(path.join(out, "index.html"), page);
  await writeFile(
    path.join(out, "standalone.html"),
    `<!doctype html>\n<html lang="en">\n<head>\n<meta charset="utf-8">\n<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">\n<style>body{margin:0}img{max-width:100%}[hidden]{display:none!important}</style>\n</head>\n<body>\n${page}</body>\n</html>\n`
  );
  console.log(`dist/app.js ${(bytes / 1024).toFixed(0)} KB, index.html ${(page.length / 1024).toFixed(0)} KB`);
}
