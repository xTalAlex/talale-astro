// @vitest-environment happy-dom
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { defineComponent, nextTick } from "vue";

import { useUrlQueryString } from "@src/lib/useUrlQueryString";

import { mountVueComponent } from "./support/renderVue";

let app: Awaited<ReturnType<typeof mountVueComponent>> | undefined;

const mountComposable = async (options: {
  key?: string;
  defaultValue?: string;
  allowedValues?: string[] | null;
  omitDefault?: boolean;
}) => {
  let state: ReturnType<typeof useUrlQueryString> | undefined;
  const Harness = defineComponent({
    setup() {
      state = useUrlQueryString({
        key: "tab",
        defaultValue: "info",
        allowedValues: ["info", "edit", "recordings"],
        ...options,
      });
      return () => null;
    },
  });
  app = await mountVueComponent(Harness);
  await nextTick();
  return state as ReturnType<typeof useUrlQueryString>;
};

describe("useUrlQueryString", () => {
  beforeEach(() => {
    window.history.replaceState(null, "", "/profile/");
  });

  afterEach(() => {
    app?.unmount();
    app = undefined;
    document.body.innerHTML = "";
    window.history.replaceState(null, "", "/profile/");
  });

  it("reads a valid value from the URL", async () => {
    window.history.replaceState(null, "", "/profile/?tab=recordings");
    const state = await mountComposable({});

    expect(state.value.value).toBe("recordings");
    expect(window.location.search).toBe("?tab=recordings");
  });

  it("falls back to the default and normalizes invalid values", async () => {
    window.history.replaceState(null, "", "/profile/?tab=missing#section");
    const state = await mountComposable({});

    expect(state.value.value).toBe("info");
    expect(window.location.search).toBe("");
    expect(window.location.hash).toBe("#section");
  });

  it("pushes values and omits the default value", async () => {
    const state = await mountComposable({});
    state.setValue("edit");
    await nextTick();

    expect(state.value.value).toBe("edit");
    expect(window.location.search).toBe("?tab=edit");

    state.setValue("info");
    await nextTick();

    expect(window.location.search).toBe("");
  });

  it("can replace the current history entry instead of pushing", async () => {
    window.history.replaceState(null, "", "/profile/?other=1");
    const state = await mountComposable({});
    state.setValue("edit", { replace: true });
    await nextTick();

    expect(window.location.href).toBe(
      `${window.location.origin}/profile/?other=1&tab=edit`,
    );
  });

  it("updates on popstate and removes the listener on unmount", async () => {
    const state = await mountComposable({});
    window.history.replaceState(null, "", "/profile/?tab=recordings");
    window.dispatchEvent(new PopStateEvent("popstate"));
    await nextTick();
    expect(state.value.value).toBe("recordings");

    app?.unmount();
    app = undefined;
    window.history.replaceState(null, "", "/profile/?tab=edit");
    window.dispatchEvent(new PopStateEvent("popstate"));
    expect(state.value.value).toBe("recordings");
  });
});
