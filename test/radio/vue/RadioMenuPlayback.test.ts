// @vitest-environment happy-dom
import { beforeEach, describe, expect, it, vi } from "vitest";
import { nextTick } from "vue";

import RadioMenu from "@src/components/vue/RadioMenu.vue";

import { flushPromises } from "../../support/dom";
import { mountVueComponent } from "../../support/renderVue";
import {
  getDirectStation,
  getHlsStation,
  getStationButton,
} from "../fixtures/radio";
import { hlsMock, setupRadioMocks } from "../mocks/radio";

vi.mock(
  "hls.js/light",
  async () => (await import("../mocks/radio")).hlsJsModule,
);

describe("radio player", () => {
  let media: ReturnType<typeof setupRadioMocks>;

  beforeEach(() => {
    media = setupRadioMocks();
  });

  it("uses hls.js for HLS stations", async () => {
    media.play.mockResolvedValue();

    const app = await mountVueComponent(RadioMenu);
    const hlsStation = getHlsStation();

    getStationButton(hlsStation.name)?.click();
    await nextTick();

    await vi.waitFor(() => {
      expect(hlsMock.loadSource).toHaveBeenCalledWith(hlsStation.url);
    });
    expect(hlsMock.attachMedia).toHaveBeenCalledWith(
      document.querySelector("audio"),
    );

    await flushPromises();
    app.unmount();
  });

  it("sets the audio source directly for non-HLS stations", async () => {
    media.play.mockResolvedValue();

    const app = await mountVueComponent(RadioMenu);
    const directStation = getDirectStation();

    getStationButton(directStation.name)?.click();
    await nextTick();

    expect(document.querySelector("audio")?.getAttribute("src")).toBe(
      directStation.url,
    );
    expect(hlsMock.loadSource).not.toHaveBeenCalled();

    await flushPromises();
    app.unmount();
  });

  it("restores playback from the stored radio station", async () => {
    const play = media.play.mockResolvedValue();

    const storedStation = getDirectStation();
    window.localStorage.setItem(
      "lastRadioStation",
      JSON.stringify({ ...storedStation, isPlaying: true }),
    );

    const app = await mountVueComponent(RadioMenu);
    await nextTick();

    expect(document.querySelector("audio")?.getAttribute("src")).toBe(
      storedStation.url,
    );
    await vi.waitFor(() => {
      expect(play).toHaveBeenCalledTimes(1);
    });

    await flushPromises();
    app.unmount();
  });
});
