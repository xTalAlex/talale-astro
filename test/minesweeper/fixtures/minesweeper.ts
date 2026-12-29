import { vi } from "vitest";

import Minesweeper from "@src/components/Minesweeper.astro";
import { initMinesweeper } from "@src/scripts/minesweeper";
import { createBoardFromBombs } from "@src/scripts/minesweeper/board";

import { renderAstroComponentToBody } from "../../support/renderAstro";
import { createBoardMock } from "../mocks/minesweeper";

import { BOMB_IDS } from "./board";

let instance: { destroy(): void } | undefined;

export async function setupMinesweeperTest() {
  createBoardMock
    .mockReset()
    .mockImplementation(() => createBoardFromBombs(BOMB_IDS));
  await renderAstroComponentToBody(Minesweeper, {}, { vue: true });

  const dataLayerPush = vi.fn();
  vi.stubGlobal("dataLayerPush", dataLayerPush);

  const fetchMock = vi.fn().mockResolvedValue({ ok: true, status: 200 });
  vi.stubGlobal("fetch", fetchMock);

  const authStore = await import("@src/lib/authStore");
  authStore.isLogged.set(false);

  const playAudio = vi
    .spyOn(HTMLMediaElement.prototype, "play")
    .mockResolvedValue(undefined);

  instance = initMinesweeper();

  return { dataLayerPush, fetchMock, playAudio, authStore };
}

export function destroyMinesweeperTest() {
  if (instance) {
    instance.destroy();
    instance = undefined;
  }
}
