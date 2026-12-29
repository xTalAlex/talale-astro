import { vi } from "vitest";

import { mockMediaPlayback } from "../../support/media";
import { stubLocalStorage } from "../../support/storage";

const loadSource = vi.fn();
const attachMedia = vi.fn();
const isSupported = vi.fn(() => true);
const Hls = Object.assign(
  vi.fn(function () {
    return { loadSource, attachMedia };
  }),
  { isSupported },
);

export const hlsMock = { Hls, loadSource, attachMedia, isSupported };
export const hlsJsModule = { default: Hls };

export function setupRadioMocks() {
  stubLocalStorage();
  return mockMediaPlayback();
}

export function mockPendingPlayback(
  play: ReturnType<typeof mockMediaPlayback>["play"],
) {
  let resolvePlayback = () => {};
  play.mockImplementation(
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
