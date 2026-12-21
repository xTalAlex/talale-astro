import { describe, expect, it } from "vitest";

import GameCard from "@src/components/GameCard.astro";
import type { NormalizedGame } from "@src/types";

import { cleanupAfterEach, renderAstroComponentToBody } from "./helpers";

cleanupAfterEach();

const releaseDate = Math.floor(Date.now() / 1000) + 60 * 60 * 24 * 30;

const game: NormalizedGame = {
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

describe("game card", () => {
  it("renders the wishlist button for the game", async () => {
    await renderAstroComponentToBody(GameCard, { game });

    const button = document.querySelector(
      '[data-wishlist-id="game-1"]',
    ) as HTMLButtonElement | null;

    expect(document.getElementById("game-1")).not.toBeNull();
    expect(button).not.toBeNull();
    expect(button?.getAttribute("aria-label")).toBe("Aggiungi alla wishlist");
    expect(button?.getAttribute("aria-pressed")).toBe("false");
    expect(button?.textContent?.trim()).toBe("+");
    expect(button?.closest(".tooltip")?.getAttribute("data-tip")).toBe("Salva");
  });

  it("renders the swiper carousel markup", async () => {
    await renderAstroComponentToBody(GameCard, { game });

    expect(document.querySelectorAll(".swiper").length).toBe(1);
    expect(document.querySelectorAll(".swiper-wrapper").length).toBe(1);
    expect(document.querySelectorAll(".swiper-slide").length).toBe(3);
    expect(document.querySelector(".swiper-pagination")).not.toBeNull();
    expect(document.querySelector(".swiper-button-prev")).not.toBeNull();
    expect(document.querySelector(".swiper-button-next")).not.toBeNull();
  });
});
