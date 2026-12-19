import vueRenderer from "@astrojs/vue/server.js";
import { experimental_AstroContainer as AstroContainer } from "astro/container";

export async function createTestContainer() {
  const container = await AstroContainer.create();
  container.addServerRenderer({ renderer: vueRenderer });
  return container;
}

export async function mountComponent(
  container: Awaited<ReturnType<typeof createTestContainer>>,
  component: Parameters<
    Awaited<ReturnType<typeof createTestContainer>>["renderToString"]
  >[0],
) {
  document.body.replaceChildren(
    document
      .createRange()
      .createContextualFragment(await container.renderToString(component)),
  );
}
