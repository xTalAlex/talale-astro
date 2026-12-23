// @vitest-environment happy-dom
import { beforeEach, describe, expect, it, vi } from "vitest";
import { nextTick } from "vue";

import RadioMenu from "@src/components/vue/RadioMenu.vue";
import { stations } from "@src/data/radioStations";

import { cleanupAfterEach, mountVueComponent } from "./helpers";

cleanupAfterEach();

const getStationButton = (name: string) =>
  Array.from(document.querySelectorAll("button")).find((button) =>
    button.textContent?.includes(name),
  );

const getMenuHeaderLoadingSpinner = () =>
  document.querySelector("ul.menu > li:first-child .loading");

const getMenuHeaderRadioIcon = () =>
  document.querySelector("ul.menu > li:first-child svg");

const getPlaybackToggle = () =>
  document.querySelector<HTMLElement>(
    "ul.menu > li:nth-child(3) .cursor-pointer",
  );

const getPlaybackIcons = () => {
  const icons = document.querySelectorAll("ul.menu > li:nth-child(3) svg");

  return { play: icons[0], pause: icons[1] };
};

const flushPromises = () => new Promise((resolve) => setTimeout(resolve, 0));

function createStorageMock() {
  const values = new Map<string, string>();

  return {
    getItem: (key: string) => values.get(key) ?? null,
    setItem: (key: string, value: string) => {
      values.set(key, String(value));
    },
    removeItem: (key: string) => {
      values.delete(key);
    },
    clear: () => {
      values.clear();
    },
  };
}

const getDirectStation = () => {
  const station = stations.find(
    (candidate) => !candidate.url.includes(".m3u8"),
  );
  expect(station).toBeDefined();
  return station!;
};

function mockPendingPlayback() {
  let resolvePlayback = () => {};
  const play = vi.spyOn(HTMLMediaElement.prototype, "play").mockImplementation(
    () =>
      new Promise<void>((resolve) => {
        resolvePlayback = resolve;
      }),
  );

  return {
    play,
    finishPlayback: () => resolvePlayback(),
  };
}

describe("radio menu", () => {
  beforeEach(() => {
    vi.stubGlobal("localStorage", createStorageMock());
    vi.spyOn(HTMLMediaElement.prototype, "pause").mockImplementation(() => {});
  });

  it("shows a loading spinner instead of the radio icon while loading", async () => {
    const { play, finishPlayback } = mockPendingPlayback();

    const app = await mountVueComponent(RadioMenu);
    const directStation = getDirectStation();

    getStationButton(directStation.name)?.click();
    await nextTick();

    expect(getMenuHeaderLoadingSpinner()).not.toBeNull();
    expect(
      getMenuHeaderLoadingSpinner()?.classList.contains("loading-bars"),
    ).toBe(true);
    expect(
      getMenuHeaderLoadingSpinner()?.classList.contains("text-accent"),
    ).toBe(false);
    expect(getMenuHeaderRadioIcon()).toBeNull();
    expect(getPlaybackIcons().play?.classList.contains("hidden")).toBe(true);
    expect(getPlaybackIcons().pause?.classList.contains("hidden")).toBe(false);

    await vi.waitFor(() => {
      expect(play).toHaveBeenCalledTimes(1);
    });

    finishPlayback();
    await flushPromises();
    await nextTick();

    expect(getMenuHeaderLoadingSpinner()).toBeNull();
    expect(getMenuHeaderRadioIcon()).not.toBeNull();
    expect(getPlaybackIcons().play?.classList.contains("hidden")).toBe(true);
    expect(getPlaybackIcons().pause?.classList.contains("hidden")).toBe(false);

    app.unmount();
  });

  it("cancels loading and shows the play icon when pausing", async () => {
    const { play, finishPlayback } = mockPendingPlayback();

    const app = await mountVueComponent(RadioMenu);
    const directStation = getDirectStation();

    getStationButton(directStation.name)?.click();
    await vi.waitFor(() => {
      expect(play).toHaveBeenCalledTimes(1);
    });
    await nextTick();

    getPlaybackToggle()?.click();
    await nextTick();

    expect(getMenuHeaderLoadingSpinner()).toBeNull();
    expect(getMenuHeaderRadioIcon()).not.toBeNull();
    expect(getPlaybackIcons().play?.classList.contains("hidden")).toBe(false);
    expect(getPlaybackIcons().pause?.classList.contains("hidden")).toBe(true);

    finishPlayback();
    await flushPromises();
    expect(play).toHaveBeenCalledTimes(1);

    app.unmount();
  });

  it("hides the loading spinner when playback fails", async () => {
    const debug = vi.spyOn(console, "debug").mockImplementation(() => {});
    vi.spyOn(HTMLMediaElement.prototype, "play").mockRejectedValue(
      new Error("Playback failed"),
    );

    const app = await mountVueComponent(RadioMenu);
    const directStation = getDirectStation();

    getStationButton(directStation.name)?.click();
    await vi.waitFor(() => {
      expect(debug).toHaveBeenCalled();
    });
    await nextTick();

    expect(getMenuHeaderLoadingSpinner()).toBeNull();
    expect(getMenuHeaderRadioIcon()).not.toBeNull();

    app.unmount();
  });
});
