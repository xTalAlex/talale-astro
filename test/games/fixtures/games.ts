import type { NormalizedGame } from "@src/types";

export const releaseDate = Math.floor(Date.now() / 1000) + 60 * 60 * 24 * 30;

export const defaultSearchGames = [
  { name: "Pokémon Black", slug: "pokemon-black" },
  { name: "Ace Attorney", slug: "ace-attorney" },
];

export const gameCardFixture: NormalizedGame = {
  slug: "game-1",
  name: "Game One",
  url: "https://example.com/game-1",
  cover: {
    url: "https://example.com/game-1.jpg",
    thumb: "https://example.com/game-1-thumb.jpg",
  },
  artworks: [{ url: "https://example.com/game-1-artwork.jpg" }],
  screenshots: [{ url: "https://example.com/game-1-screenshot.jpg" }],
  firstReleaseDate: releaseDate,
  summary: "A test game",
};
