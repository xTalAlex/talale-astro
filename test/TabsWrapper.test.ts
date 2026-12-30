// @vitest-environment happy-dom
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { createApp, h, nextTick } from "vue";

import TabItem from "@src/components/vue/common/TabItem.vue";
import TabsWrapper from "@src/components/vue/common/TabsWrapper.vue";

import { click } from "./support/dom";

const tabs = () => [...document.querySelectorAll(".tab")] as HTMLElement[];

const activeTab = () =>
  document.querySelector(".tab-active")?.textContent?.trim();

const tabButton = (label: string) =>
  tabs().find((tab) => tab.textContent?.trim() === label) as HTMLElement;

describe("TabsWrapper query string sync", () => {
  let app: ReturnType<typeof createApp> | undefined;

  const mountTabs = () => {
    const container = document.createElement("div");
    document.body.appendChild(container);
    app = createApp({
      render: () =>
        h(
          TabsWrapper,
          { tabs: ["Info", "Edit", "Recordings"], headerClass: "" },
          {
            default: () => [
              h(TabItem, { title: "Info" }, () => "Info content"),
              h(TabItem, { title: "Edit" }, () => "Edit content"),
              h(TabItem, { title: "Recordings" }, () => "Recordings content"),
            ],
          },
        ),
    });
    app.mount(container);
  };

  beforeEach(() => {
    window.history.replaceState(null, "", "/profile/");
  });

  afterEach(() => {
    app?.unmount();
    app = undefined;
    document.body.innerHTML = "";
    window.history.replaceState(null, "", "/profile/");
  });

  it("opens the tab selected by the query string", async () => {
    window.history.replaceState(null, "", "/profile/?tab=recordings");
    mountTabs();
    await nextTick();

    expect(activeTab()).toBe("Recordings");
  });

  it("falls back to the first tab for unknown values", async () => {
    window.history.replaceState(null, "", "/profile/?tab=missing");
    mountTabs();
    await nextTick();

    expect(activeTab()).toBe("Info");
    expect(window.location.search).toBe("");
  });

  it("updates the query string when switching tabs", async () => {
    mountTabs();
    await nextTick();

    click(tabButton("Recordings"));
    await nextTick();

    expect(activeTab()).toBe("Recordings");
    expect(window.location.search).toBe("?tab=recordings");

    click(tabButton("Info"));
    await nextTick();

    expect(activeTab()).toBe("Info");
    expect(window.location.search).toBe("");
  });

  it("reacts to browser history navigation", async () => {
    window.history.replaceState(null, "", "/profile/?tab=recordings");
    mountTabs();
    await nextTick();
    window.history.replaceState(null, "", "/profile/?tab=edit");
    window.dispatchEvent(new PopStateEvent("popstate"));
    await nextTick();

    expect(activeTab()).toBe("Edit");
  });
});
