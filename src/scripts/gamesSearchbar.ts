import Config from "@src/config/general.json";
import { searchOptions } from "@src/lib/fuseHelpers";
import { toTrimmedAlphanumeric } from "@src/lib/utils";
import Fuse from "fuse.js";

export async function initGamesSearchbar() {
  const searchInput = document.getElementById(
    "search-input",
  ) as HTMLInputElement;
  const searchButton = document.getElementById(
    "search-button",
  ) as HTMLButtonElement;
  const clearButton = document.getElementById(
    "clear-button",
  ) as HTMLButtonElement;
  const placeholder = document.getElementById("placeholder") as HTMLElement;
  const noResults = document.getElementById("no-results") as HTMLElement;
  const searchResults = document.getElementById(
    "search-results",
  ) as HTMLElement;
  const resultTemplate = document.getElementById(
    "search-result-template",
  ) as HTMLTemplateElement;
  const controller = new AbortController();
  const { signal } = controller;

  const response = await fetch("/searchindex.json");
  const data: Array<Record<string, unknown>> = await response.json();
  const fuse = new Fuse(data, searchOptions);

  let debounceTimer: ReturnType<typeof setTimeout> | undefined;

  const getPageNumberByRef = (ref: number) => {
    return Math.max(Math.ceil(ref / Config.igdb.gamesPerPage), 1);
  };

  const search = async () => {
    var query = toTrimmedAlphanumeric(searchInput.value);
    if (query.length > 2) {
      noResults.hidden = true;
      const res = fuse.search(query);
      const fragment = document.createDocumentFragment();
      if (res.length) {
        for (const item of res) {
          const node = resultTemplate.content.cloneNode(
            true,
          ) as DocumentFragment;
          const link = node.querySelector("a") as HTMLAnchorElement;
          const badge = node.querySelector("div") as HTMLDivElement;
          link.href = `/nintendo-switch/${getPageNumberByRef(
            item.refIndex,
          )}/#${encodeURIComponent(String(item.item.slug))}`;
          badge.textContent = String(item.item.name);

          fragment.appendChild(node);
        }
      } else {
        noResults.hidden = false;
      }
      placeholder.hidden = true;
      searchResults.hidden = false;
      searchResults.replaceChildren(fragment);
      window.history.replaceState(
        null,
        "",
        "?query=" + encodeURIComponent(query),
      );
    }
  };

  const quickSearch = async (query: string) => {
    const res = fuse.search(query);
    if (res.length) {
      const item = res[0].item as { slug: string };
      let gameUrl = `/nintendo-switch/${getPageNumberByRef(res[0].refIndex)}/#${encodeURIComponent(item.slug)}`;
      window.location.href = gameUrl;
    }
  };

  const clear = () => {
    searchInput.value = "";
    searchResults.replaceChildren();
    noResults.hidden = true;
    searchResults.hidden = true;
    placeholder.hidden = false;
    window.history.replaceState(null, "", window.location.pathname);
  };

  const debouncedSearch = () => {
    clearTimeout(debounceTimer);
    debounceTimer = setTimeout(search, 300);
  };

  const focusSearch = (event: KeyboardEvent) => {
    if (event.ctrlKey && event.key === "c") {
      event.preventDefault();
      searchInput.focus();
    }
  };

  const clearShortcut = (event: KeyboardEvent) => {
    if (event.ctrlKey && event.key === "x") {
      event.preventDefault();
      clear();
    }
  };

  const handleQuickSearch = (event: Event) => {
    const detail = (event as CustomEvent<string>).detail;
    if (detail) quickSearch(detail);
  };

  searchInput.addEventListener("keyup", debouncedSearch);
  searchButton.addEventListener("click", search);
  clearButton.addEventListener("click", clear);
  document.addEventListener("keyup", focusSearch, { signal });
  document.addEventListener("keyup", clearShortcut, { signal });
  document.addEventListener("quickSearch", handleQuickSearch, { signal });

  const params = new URL(window.location.href).searchParams;
  const query = params.get("query");
  if (query) {
    searchInput.value = decodeURIComponent(query);
    search();
  } else if (searchInput.value) {
    search();
  }

  return {
    destroy() {
      controller.abort();
      clearTimeout(debounceTimer);
      searchInput.removeEventListener("keyup", debouncedSearch);
      searchButton.removeEventListener("click", search);
      clearButton.removeEventListener("click", clear);
    },
  };
}
