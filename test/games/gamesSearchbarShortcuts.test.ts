// @vitest-environment node
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { emitAppEvent } from "@src/lib/appEvents";

import {
  getInput,
  getPlaceholder,
  getResults,
  renderGamesSearchbar,
  startGamesSearchbar,
} from "./fixtures/searchbar";

vi.mock(
  "@src/data/gamesCatalog",
  async () => (await import("./mocks/games")).gamesCatalogModule,
);

describe("games searchbar shortcuts", () => {
  let gamesSearchbarInstance: { destroy(): void } | undefined;

  beforeEach(async () => {
    await renderGamesSearchbar();
  });

  afterEach(() => {
    gamesSearchbarInstance?.destroy();
    gamesSearchbarInstance = undefined;
  });

  it("debounces typing and supports ctrl+c and ctrl+x shortcuts", async () => {
    vi.useFakeTimers();
    gamesSearchbarInstance = await startGamesSearchbar();
    const focus = vi.spyOn(getInput(), "focus");

    getInput().value = "Pokémon";
    getInput().dispatchEvent(new Event("keyup", { bubbles: true }));

    vi.advanceTimersByTime(299);
    expect(getResults().hidden).toBe(true);
    vi.advanceTimersByTime(1);
    expect(getResults().hidden).toBe(false);

    const focusShortcut = new KeyboardEvent("keyup", {
      key: "c",
      ctrlKey: true,
      bubbles: true,
      cancelable: true,
    });
    document.dispatchEvent(focusShortcut);
    expect(focus).toHaveBeenCalled();
    expect(focusShortcut.defaultPrevented).toBe(true);

    const clearShortcut = new KeyboardEvent("keyup", {
      key: "x",
      ctrlKey: true,
      bubbles: true,
      cancelable: true,
    });
    document.dispatchEvent(clearShortcut);
    expect(clearShortcut.defaultPrevented).toBe(true);
    expect(getInput().value).toBe("");
    expect(getPlaceholder().hidden).toBe(false);
  });

  it("navigates to the first result on quickSearch", async () => {
    gamesSearchbarInstance = await startGamesSearchbar();

    emitAppEvent("quickSearch", "Ace Attorney");

    expect(window.location.href).toContain("/nintendo-switch/1/#ace-attorney");
  });
});
