// @vitest-environment happy-dom
import { beforeEach, describe, expect, it, vi } from "vitest";
import { nextTick } from "vue";

import RadioMenu from "@src/components/vue/RadioMenu.vue";
import { stations } from "@src/data/radioStations";

import { cleanupAfterEach, mountVueComponent } from "./helpers";

cleanupAfterEach();

const hlsMock = vi.hoisted(() => {
  const loadSource = vi.fn();
  const attachMedia = vi.fn();
  const isSupported = vi.fn(() => true);
  const Hls = Object.assign(
    vi.fn(function () {
      return { loadSource, attachMedia };
    }),
    { isSupported },
  );

  return { Hls, loadSource, attachMedia };
});

vi.mock("hls.js", () => ({ default: hlsMock.Hls }));

const getStationButton = (name: string) =>
  Array.from(document.querySelectorAll("button")).find((button) =>
    button.textContent?.includes(name),
  );

const flushPromises = () => new Promise((resolve) => setTimeout(resolve, 0));

const createStorageMock = () => {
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
};

describe("radio menu", () => {
  beforeEach(() => {
    vi.stubGlobal("localStorage", createStorageMock());
  });

  it("uses hls.js for HLS stations", async () => {
    vi.spyOn(HTMLMediaElement.prototype, "play").mockResolvedValue();
    vi.spyOn(HTMLMediaElement.prototype, "pause").mockImplementation(() => {});

    const app = await mountVueComponent(RadioMenu);
    const hlsStation = stations.find((station) =>
      station.url.includes(".m3u8"),
    );

    expect(hlsStation).toBeDefined();

    const button = getStationButton(hlsStation!.name);
    button?.click();
    await nextTick();

    await vi.waitFor(() => {
      expect(hlsMock.loadSource).toHaveBeenCalledWith(hlsStation!.url);
    });
    expect(hlsMock.attachMedia).toHaveBeenCalledWith(
      document.querySelector("audio"),
    );

    await flushPromises();
    app.unmount();
  });

  it("sets the audio source directly for non-HLS stations", async () => {
    vi.spyOn(HTMLMediaElement.prototype, "play").mockResolvedValue();
    vi.spyOn(HTMLMediaElement.prototype, "pause").mockImplementation(() => {});

    const app = await mountVueComponent(RadioMenu);
    const directStation = stations.find(
      (station) => !station.url.includes(".m3u8"),
    );

    expect(directStation).toBeDefined();

    const button = getStationButton(directStation!.name);
    button?.click();
    await nextTick();

    expect(document.querySelector("audio")?.getAttribute("src")).toBe(
      directStation!.url,
    );
    expect(hlsMock.loadSource).not.toHaveBeenCalled();

    await flushPromises();
    app.unmount();
  });

  it("restores playback from the stored radio station", async () => {
    const play = vi
      .spyOn(HTMLMediaElement.prototype, "play")
      .mockResolvedValue();
    vi.spyOn(HTMLMediaElement.prototype, "pause").mockImplementation(() => {});

    const storedStation = stations.find(
      (station) => !station.url.includes(".m3u8"),
    );
    expect(storedStation).toBeDefined();

    window.localStorage.setItem(
      "lastRadioStation",
      JSON.stringify({ ...storedStation, isPlaying: true }),
    );

    const app = await mountVueComponent(RadioMenu);
    await nextTick();

    expect(document.querySelector("audio")?.getAttribute("src")).toBe(
      storedStation!.url,
    );
    await vi.waitFor(() => {
      expect(play).toHaveBeenCalledTimes(1);
    });

    await flushPromises();
    app.unmount();
  });
});
