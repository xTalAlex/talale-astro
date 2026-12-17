/// <reference types="vitest/config" />
import { getViteConfig } from "astro/config";
import { loadEnv } from "vite";

export default getViteConfig({
  test: {
    environment: "./test/environments/happyDomSsr.ts",
    env: loadEnv("test", process.cwd(), ""),
  },
});
