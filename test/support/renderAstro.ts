import { GlobalRegistrator } from "@happy-dom/global-registrator";
import { experimental_AstroContainer } from "astro/container";
import type { experimental_AstroContainer as AstroContainer } from "astro/container";

type AstroComponent = Parameters<AstroContainer["renderToString"]>[0];

GlobalRegistrator.register({
  url: "http://localhost:3000",
  settings: { disableErrorCapturing: true },
});

let container: Promise<AstroContainer> | undefined;

/**
 * Returns the shared Astro Container used for SSR rendering in tests,
 * creating it on first use. Registers the Vue server renderer only when
 * requested so components without Vue islands skip that dependency.
 */
function getContainer(withVue: boolean) {
  const vueRendererModule = withVue
    ? import("@astrojs/vue/server.js")
    : Promise.resolve(null);
  container ??= vueRendererModule.then(async (vueRenderer) => {
    const instance = await experimental_AstroContainer.create();
    if (vueRenderer) {
      instance.addServerRenderer({
        renderer: vueRenderer.default,
      });
    }
    return instance;
  });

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
  options: { vue?: boolean } = {},
) {
  const html = await (
    await getContainer(options.vue ?? false)
  ).renderToString(component, { props });

  document.body.replaceChildren(
    document.createRange().createContextualFragment(html),
  );
}
