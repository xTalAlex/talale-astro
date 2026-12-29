/// <reference types="vitest/config" />
import { getViteConfig } from "astro/config";

export default getViteConfig({
  test: {
    // Astro Container API requires the SSR Vite environment to compile .astro
    // components, while tests still need browser globals. happyDomSsr combines
    // happy-dom with viteEnvironment: "ssr". Revisit on Vitest/Astro major upgrades.
    environment: "./test/environments/happyDomSsr.ts",
    setupFiles: ["./test/support/setup.ts"],
  },
});
