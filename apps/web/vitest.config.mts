import path from "node:path";
import { defineConfig } from "vitest/config";

export default defineConfig({
  resolve: { alias: { "@": path.resolve(import.meta.dirname, "src") } },
  test: {
    include: ["src/**/*.test.ts"],
    environment: "node",
    // modules are shared between files in a worker; tests clean up their own globals
    isolate: false,
    // the platform sweep assembles every option of every slot; a loaded CI
    // machine needs far more than the 5 s default for that
    testTimeout: 120_000,
  },
});
