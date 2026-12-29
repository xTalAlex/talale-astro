// @vitest-environment node
import { describe, expect, it } from "vitest";

import GameCard from "@src/components/GameCard.astro";

import { renderAstroComponentToBody } from "../support/renderAstro";

import { gameCardFixture as game } from "./fixtures/games";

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
