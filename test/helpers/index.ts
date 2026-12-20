import type { experimental_AstroContainer as AstroContainer } from "astro/container";
import { afterEach, vi } from "vitest";
import { createApp, nextTick } from "vue";

type AstroComponent = Parameters<AstroContainer["renderToString"]>[0];
type VueComponent = Parameters<typeof createApp>[0];

let container: Promise<AstroContainer> | undefined;

/**
 * Returns the shared Astro Container used for SSR rendering in tests,
 * creating it on first use. Registers the Vue server renderer so
 * components containing Vue islands can be rendered as well.
 */
function getContainer() {
  container ??= Promise.all([
    import("@astrojs/vue/server.js"),
    import("astro/container"),
  ]).then(
    async ([{ default: vueRenderer }, { experimental_AstroContainer }]) => {
      const instance = await experimental_AstroContainer.create();
      instance.addServerRenderer({ renderer: vueRenderer });
      return instance;
    },
  );

  return container;
}

/**
 * Server-renders an Astro component to HTML and replaces the content of
 * `document.body` with the resulting nodes, making it available for DOM
 * assertions in tests.
 */
export async function renderAstroComponentToBody(
  component: AstroComponent,
  props: Record<string, unknown> = {},
) {
  const html = await (
    await getContainer()
  ).renderToString(component, { props });

  document.body.replaceChildren(
    document.createRange().createContextualFragment(html),
  );
}

/**
 * Mounts a Vue component into a new container appended to `document.body`
 * and waits for the first render to complete.
 */
export async function mountVueComponent(
  component: VueComponent,
  props?: Record<string, unknown>,
) {
  const container = document.createElement("div");
  document.body.appendChild(container);
  const app = createApp(component, props);
  app.mount(container);
  await nextTick();
  return app;
}

/**
 * Restores real timers, restores spies, resets all mocks, unstubs globals
 * and environment values, and clears the DOM body and browser history when
 * a DOM is available. Does not clear localStorage or sessionStorage; tests
 * that use real storage must clear it explicitly.
 */
export function resetTestEnvironment() {
  vi.useRealTimers();
  vi.restoreAllMocks();
  vi.resetAllMocks();
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();

  if (typeof document !== "undefined") {
    document.body.replaceChildren();
    window.history.replaceState({}, "", "/");
  }
}

/**
 * Registers an `afterEach` hook that resets the test environment with
 * `resetTestEnvironment`. Call it once at the top level of test files that
 * need per-test isolation.
 */
export function cleanupAfterEach() {
  afterEach(resetTestEnvironment);
}
