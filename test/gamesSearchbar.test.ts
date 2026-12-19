import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import GamesSearchbar from "@src/components/GamesSearchbar.astro";
import { initGamesSearchbar } from "@src/scripts/gamesSearchbar";

import {
  createTestContainer,
  mountComponent,
} from "./helpers/renderAstroComponent";

vi.mock("@src/data/gamesCatalog", () => ({
  gamesCount: 146,
  games: [],
}));

const container = await createTestContainer();

const defaultGames = [
  { name: "Pokémon Black", slug: "pokemon-black" },
  { name: "Ace Attorney", slug: "ace-attorney" },
];

const getInput = () =>
  document.getElementById("search-input") as HTMLInputElement;
const getSearchButton = () =>
  document.getElementById("search-button") as HTMLButtonElement;
const getClearButton = () =>
  document.getElementById("clear-button") as HTMLButtonElement;
const getResults = () =>
  document.getElementById("search-results") as HTMLElement;
const getNoResults = () => document.getElementById("no-results") as HTMLElement;
const getPlaceholder = () =>
  document.getElementById("placeholder") as HTMLElement;

const search = async (query: string) => {
  getInput().value = query;
  getSearchButton().click();
  await Promise.resolve();
};

describe("games searchbar", () => {
  let gamesSearchbarInstance: { destroy(): void } | undefined;
  let fetchMock: ReturnType<typeof vi.fn>;

  const start = async () => {
    gamesSearchbarInstance = await initGamesSearchbar();
  };

  beforeEach(async () => {
    vi.clearAllMocks();
    await mountComponent(container, GamesSearchbar);

    fetchMock = vi.fn().mockResolvedValue({
      json: async () => defaultGames,
    });
    vi.stubGlobal("fetch", fetchMock);
    window.history.replaceState({}, "", "/nintendo-switch");
  });

  afterEach(() => {
    gamesSearchbarInstance?.destroy();
    gamesSearchbarInstance = undefined;
    vi.useRealTimers();
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
    window.history.replaceState({}, "", "/");
  });

  it("fetches the search index and renders matching results with page-aware links", async () => {
    const games = [
      ...Array.from({ length: 20 }, (_, index) => ({
        name: `Zelda Clone ${index}`,
        slug: `zelda-clone-${index}`,
      })),
      { name: "Metroid Prime", slug: "metroid prime" },
    ];
    fetchMock.mockResolvedValue({ json: async () => games });

    await start();
    await search("Metroid");

    expect(fetchMock).toHaveBeenCalledWith("/searchindex.json");
    expect(getPlaceholder().hidden).toBe(true);
    expect(getResults().hidden).toBe(false);
    expect(getNoResults().hidden).toBe(true);

    const links = getResults().querySelectorAll("a");
    expect(links).toHaveLength(1);
    expect(links[0].getAttribute("href")).toBe(
      "/nintendo-switch/2/#metroid%20prime",
    );
    expect(getResults().querySelector("div")?.textContent).toBe(
      "Metroid Prime",
    );
    expect(window.location.search).toBe("?query=Metroid");
  });

  it("shows the no-results state when nothing matches", async () => {
    await start();
    await search("zzzzzz");

    expect(getNoResults().hidden).toBe(false);
    expect(getPlaceholder().hidden).toBe(true);
    expect(getResults().hidden).toBe(false);
    expect(getResults().children).toHaveLength(0);
  });

  it("ignores queries shorter than three alphanumeric characters", async () => {
    await start();
    await search("ab!");

    expect(getResults().hidden).toBe(true);
    expect(getPlaceholder().hidden).toBe(false);
    expect(window.location.search).toBe("");
  });

  it("clears the search and resets the URL", async () => {
    await start();
    await search("Pokémon");
    expect(getResults().hidden).toBe(false);

    getClearButton().click();

    expect(getInput().value).toBe("");
    expect(getResults().children).toHaveLength(0);
    expect(getNoResults().hidden).toBe(true);
    expect(getResults().hidden).toBe(true);
    expect(getPlaceholder().hidden).toBe(false);
    expect(window.location.pathname).toBe("/nintendo-switch");
    expect(window.location.search).toBe("");
  });

  it("debounces typing and supports ctrl+c and ctrl+x shortcuts", async () => {
    vi.useFakeTimers();
    await start();
    const focus = vi.spyOn(getInput(), "focus");

    getInput().value = "Pokémon";
    getInput().dispatchEvent(new Event("keyup", { bubbles: true }));

    vi.advanceTimersByTime(299);
    expect(getResults().hidden).toBe(true);
    vi.advanceTimersByTime(1);
    await Promise.resolve();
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

  it("initializes from the query string", async () => {
    window.history.replaceState({}, "", "/nintendo-switch?query=ace");

    await start();

    expect(getInput().value).toBe("ace");
    expect(getResults().hidden).toBe(false);
    expect(getResults().querySelectorAll("a")).toHaveLength(1);
    expect(getPlaceholder().hidden).toBe(true);
  });

  it("navigates to the first result on quickSearch", async () => {
    await start();

    document.dispatchEvent(
      new CustomEvent("quickSearch", { detail: "Ace Attorney" }),
    );

    expect(window.location.href).toContain("/nintendo-switch/1/#ace-attorney");
  });
});
