/// <reference types="vitest/config" />
import { getViteConfig } from "astro/config";

export default getViteConfig({
  test: {
    environment: "happy-dom",
    setupFiles: ["./test/support/setup.ts"],
    pool: "vmThreads",
  },
});
