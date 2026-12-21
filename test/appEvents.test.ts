import { afterEach, describe, expect, it, vi } from "vitest";

import { emitAppEvent, onAppEvent } from "@src/lib/appEvents";

import { cleanupAfterEach } from "./helpers";

cleanupAfterEach();

describe("app events", () => {
  const cleanups: Array<() => void> = [];

  afterEach(() => {
    cleanups.splice(0).forEach((cleanup) => cleanup());
  });

  it("delivers typed event details and stops after cleanup", () => {
    const handler = vi.fn();
    cleanups.push(onAppEvent("quickSearch", handler));

    emitAppEvent("quickSearch", "Metroid Prime");
    expect(handler).toHaveBeenCalledWith("Metroid Prime");

    cleanups.pop()?.();
    emitAppEvent("quickSearch", "Zelda");
    expect(handler).toHaveBeenCalledTimes(1);
  });

  it("supports events without a detail", () => {
    const handler = vi.fn();
    cleanups.push(onAppEvent("refreshRanking", handler));

    emitAppEvent("refreshRanking");

    expect(handler).toHaveBeenCalledTimes(1);
    expect(handler).toHaveBeenCalledWith(undefined);
  });
});
