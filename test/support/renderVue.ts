import { createApp, nextTick } from "vue";

type VueComponent = Parameters<typeof createApp>[0];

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
