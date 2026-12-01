import { defineConfig, devices } from "@playwright/test";

/**
 * End-to-end tests drive the real app in a browser.
 *
 *   pnpm --filter web-app test:e2e
 *
 * They start `next dev` on port 3210 unless E2E_BASE_URL points at a running
 * instance. The 3D view needs WebGL; on machines without a GPU the flags below
 * make Chromium render in software, which is slow, hence the long timeouts.
 * Set PLAYWRIGHT_CHROMIUM_PATH to use an already-installed Chromium.
 */
const baseURL = process.env.E2E_BASE_URL ?? "http://localhost:3210";

export default defineConfig({
  testDir: "./e2e",
  timeout: 240_000,
  expect: { timeout: 45_000 },
  fullyParallel: false,
  // One worker by default: software-rendered WebGL is CPU-bound, so more workers rarely help.
  // Every spec file builds its own browser contexts (storage is per context) and nothing is shared
  // through the server, so E2E_WORKERS=2 is safe against a running server.
  workers: Number(process.env.E2E_WORKERS ?? 1),
  // the shared dev server is edited while the suite runs (Fast Refresh reloads pages): one retry absorbs that
  retries: process.env.E2E_BASE_URL ? 1 : 0,
  reporter: [["list"]],
  use: {
    baseURL,
    trace: "off",
    actionTimeout: 60_000,
    navigationTimeout: 90_000,
    launchOptions: {
      executablePath: process.env.PLAYWRIGHT_CHROMIUM_PATH || undefined,
      args: [
        "--use-angle=swiftshader",
        "--enable-unsafe-swiftshader",
        "--ignore-gpu-blocklist",
      ],
    },
  },
  projects: [
    {
      name: "desktop",
      use: {
        ...devices["Desktop Chrome"],
        viewport: { width: 1440, height: 900 },
      },
    },
    {
      name: "phone",
      use: { ...devices["Pixel 7"], viewport: { width: 390, height: 844 } },
      // layout-independent: request-only API checks, the per-platform render sweep, and tests tagged
      // @layout-free (catalog data, build-code parsing) run on the desktop project only
      testIgnore: [/05-platforms/, /09-api/],
      grepInvert: /@layout-free/,
    },
  ],
  webServer: process.env.E2E_BASE_URL
    ? undefined
    : {
        command: "pnpm exec next dev -p 3210",
        url: baseURL,
        reuseExistingServer: true,
        timeout: 120_000,
      },
});
