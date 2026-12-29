import { vi } from "vitest";

import GamesSearchbar from "@src/components/GamesSearchbar.astro";
import { initGamesSearchbar } from "@src/scripts/gamesSearchbar";

import { renderAstroComponentToBody } from "../../support/renderAstro";

import { defaultSearchGames } from "./games";

export const getInput = () =>
  document.getElementById("search-input") as HTMLInputElement;
export const getSearchButton = () =>
  document.getElementById("search-button") as HTMLButtonElement;
export const getClearButton = () =>
  document.getElementById("clear-button") as HTMLButtonElement;
export const getResults = () =>
  document.getElementById("search-results") as HTMLElement;
export const getNoResults = () =>
  document.getElementById("no-results") as HTMLElement;
export const getPlaceholder = () =>
  document.getElementById("placeholder") as HTMLElement;

export const search = (query: string) => {
  getInput().value = query;
  getSearchButton().click();
};

export async function renderGamesSearchbar() {
  await renderAstroComponentToBody(GamesSearchbar);

  const fetchMock = vi.fn().mockResolvedValue({
    json: async () => defaultSearchGames,
  });
  vi.stubGlobal("fetch", fetchMock);
  window.history.replaceState({}, "", "/nintendo-switch");

  return fetchMock;
}

export async function startGamesSearchbar() {
  return initGamesSearchbar();
}
