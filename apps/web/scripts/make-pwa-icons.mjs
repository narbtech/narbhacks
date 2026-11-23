// Draws the home-screen icons from the real mark (the red-dot G in
// src/gunsemble/ui/kit/brand.tsx) and stores them under scripts/pwa/.
// Run only when the mark changes:  node scripts/make-pwa-icons.mjs
// build-preview.mjs copies the PNGs; the build itself needs no browser.
//
// On a shared machine, set RENDER_GATE to the path of a module that exports an
// async function returning a release callback; it is awaited before launching.
import { mkdir, writeFile } from "node:fs/promises";
import { createRequire } from "node:module";
import path from "node:path";
import { fileURLToPath } from "node:url";

const require = createRequire(import.meta.url);
const { chromium } = require("playwright");

const here = path.dirname(fileURLToPath(import.meta.url));
const outDir = path.join(here, "pwa");
await mkdir(outDir, { recursive: true });
const release = process.env.RENDER_GATE
  ? await require(process.env.RENDER_GATE)()
  : () => {};

// Same values as brand.tsx and gunsemble.css (ink-950, fog-50, BRAND_DOT).
const BG = "#06080b";
const INK = "#f4f7fb";
const DOT = "#ff453a";
const RING = "M88.3 17.9A50 50 0 1 0 100 50L68 50";
const HASHES = "M50 15L50 30M15 50L30 50M50 70L50 85";

/** The mark fills `scale` of the icon width, centred on an opaque dark square. */
const svg = (size, scale) => {
  const k = (size * scale) / 120;
  const o = (size - 120 * k) / 2;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 ${size} ${size}">
<rect width="${size}" height="${size}" fill="${BG}"/>
<g transform="translate(${o} ${o}) scale(${k}) translate(10 10)">
<path d="${RING}" fill="none" stroke="${INK}" stroke-width="20" stroke-linejoin="miter"/>
<path d="${HASHES}" fill="none" stroke="${INK}" stroke-width="6"/>
<circle cx="50" cy="50" r="9" fill="${DOT}"/>
</g></svg>`;
};

// Maskable icons are cropped to a circle of 80% of the width: keep the mark inside it.
const icons = [
  ["icon-192.png", 192, 0.68],
  ["icon-512.png", 512, 0.68],
  ["icon-maskable-512.png", 512, 0.56],
  ["apple-touch-icon.png", 180, 0.68],
];

const browser = await chromium.launch({
  args: [
    "--use-angle=swiftshader",
    "--enable-unsafe-swiftshader",
    "--ignore-gpu-blocklist",
  ],
});
try {
  for (const [name, size, scale] of icons) {
    const page = await browser.newPage({
      viewport: { width: size, height: size },
    });
    await page.setContent(
      `<style>html,body{margin:0;background:${BG}}svg{display:block}</style>${svg(size, scale)}`
    );
    await writeFile(
      path.join(outDir, name),
      await page.screenshot({ type: "png" })
    );
    await page.close();
    console.log(`wrote scripts/pwa/${name}`);
  }
} finally {
  await browser.close();
  release();
}
