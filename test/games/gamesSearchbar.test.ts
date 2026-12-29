// @vitest-environment node
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import {
  getClearButton,
  getInput,
  getNoResults,
  getPlaceholder,
  getResults,
  renderGamesSearchbar,
  search,
  startGamesSearchbar,
} from "./fixtures/searchbar";

vi.mock(
  "@src/data/gamesCatalog",
  async () => (await import("./mocks/games")).gamesCatalogModule,
);

describe("games searchbar", () => {
  let gamesSearchbarInstance: { destroy(): void } | undefined;
  let fetchMock: ReturnType<typeof vi.fn>;

  beforeEach(async () => {
    fetchMock = await renderGamesSearchbar();
  });

  afterEach(() => {
    gamesSearchbarInstance?.destroy();
    gamesSearchbarInstance = undefined;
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

    gamesSearchbarInstance = await startGamesSearchbar();
    search("Metroid");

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
    gamesSearchbarInstance = await startGamesSearchbar();
    search("zzzzzz");

    expect(getNoResults().hidden).toBe(false);
    expect(getPlaceholder().hidden).toBe(true);
    expect(getResults().hidden).toBe(false);
    expect(getResults().children).toHaveLength(0);
  });

  it("ignores queries shorter than three alphanumeric characters", async () => {
    gamesSearchbarInstance = await startGamesSearchbar();
    search("ab!");

    expect(getResults().hidden).toBe(true);
    expect(getPlaceholder().hidden).toBe(false);
    expect(window.location.search).toBe("");
  });

  it("clears the search and resets the URL", async () => {
    gamesSearchbarInstance = await startGamesSearchbar();
    search("Pokémon");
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

  it("initializes from the query string", async () => {
    window.history.replaceState({}, "", "/nintendo-switch?query=ace");

    gamesSearchbarInstance = await startGamesSearchbar();

    expect(getInput().value).toBe("ace");
    expect(getResults().hidden).toBe(false);
    expect(getResults().querySelectorAll("a")).toHaveLength(1);
    expect(getPlaceholder().hidden).toBe(true);
  });
});
