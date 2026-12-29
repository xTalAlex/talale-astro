// @vitest-environment happy-dom
import { beforeEach, describe, expect, it, vi } from "vitest";
import { nextTick } from "vue";

import RadioMenu from "@src/components/vue/RadioMenu.vue";

import { flushPromises } from "../../support/dom";
import { mountVueComponent } from "../../support/renderVue";
import {
  getDirectStation,
  getMenuHeaderLoadingSpinner,
  getMenuHeaderRadioIcon,
  getPlaybackIcons,
  getPlaybackToggle,
  getStationButton,
} from "../fixtures/radio";
import { mockPendingPlayback, setupRadioMocks } from "../mocks/radio";

describe("radio menu", () => {
  let media: ReturnType<typeof setupRadioMocks>;

  beforeEach(() => {
    media = setupRadioMocks();
  });

  it("shows a loading spinner instead of the radio icon while loading", async () => {
    const { play, finishPlayback } = mockPendingPlayback(media.play);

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
    const { play, finishPlayback } = mockPendingPlayback(media.play);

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
    media.play.mockRejectedValue(new Error("Playback failed"));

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
