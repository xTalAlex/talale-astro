import { builtinEnvironments } from "vitest/runtime";

/**
 * happy-dom environment that uses Vite's SSR transform pipeline.
 *
 * Astro components are compiled for the server (Container API) when imported
 * from a test, so the `ssr` Vite environment is required while still exposing
 * browser globals to the scripts under test.
 */
export default {
  ...builtinEnvironments["happy-dom"],
  viteEnvironment: "ssr",
};
