// @vitest-environment node
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import {
  BOMB_IDS,
  cell,
  clickCell,
  getRefreshButton,
  SAFE_IDS,
} from "./fixtures/board";
import {
  destroyMinesweeperTest,
  setupMinesweeperTest,
} from "./fixtures/minesweeper";
import { confettiMock } from "./mocks/minesweeper";

vi.mock(
  "canvas-confetti",
  async () => (await import("./mocks/minesweeper")).confettiModule,
);

vi.mock("@src/scripts/minesweeper/board", async (importOriginal) => {
  const actual =
    await importOriginal<typeof import("@src/scripts/minesweeper/board")>();
  return {
    ...actual,
    createBoard: (await import("./mocks/minesweeper")).createBoardMock,
  };
});

describe("minesweeper gameplay", () => {
  let env: Awaited<ReturnType<typeof setupMinesweeperTest>>;

  beforeEach(async () => {
    env = await setupMinesweeperTest();
  });

  afterEach(destroyMinesweeperTest);

  it("reveals an electrode on a bomb, shows the other bombs and stores the loss", () => {
    env.authStore.isLogged.set(true);
    vi.useFakeTimers();

    clickCell(15);
    clickCell(0);

    expect(cell(0).querySelector('img[data-kind="electrode"]')).not.toBeNull();
    expect(env.playAudio).toHaveBeenCalledTimes(1);
    expect(env.playAudio.mock.contexts[0]).toBe(
      document.getElementById("electrode-cry"),
    );
    expect(env.dataLayerPush).toHaveBeenCalledWith({ event: "game_lost" });
    expect(getRefreshButton().disabled).toBe(true);
    expect(env.fetchMock).toHaveBeenCalledWith(
      "/api/ranking",
      expect.objectContaining({
        method: "POST",
        body: JSON.stringify({ victory: false }),
      }),
    );

    vi.runAllTimers();

    for (const id of BOMB_IDS.slice(1)) {
      expect(
        cell(id).querySelector('img[data-kind="electrode"]'),
      ).not.toBeNull();
    }
    expect(getRefreshButton().disabled).toBe(false);
  });

  it("continues the loss flow when audio playback fails", () => {
    env.playAudio.mockImplementationOnce(() => {
      throw new Error("audio blocked");
    });

    clickCell(15);
    expect(() => clickCell(0)).not.toThrow();
    expect(getRefreshButton().disabled).toBe(true);
  });

  it("wins when all safe cells are revealed", () => {
    env.authStore.isLogged.set(true);

    for (const id of SAFE_IDS) clickCell(id);

    expect(env.playAudio).toHaveBeenCalledTimes(1);
    expect(env.playAudio.mock.contexts[0]).toBe(
      document.getElementById("item-found-fanfare"),
    );
    expect(env.dataLayerPush).toHaveBeenCalledWith({ event: "game_won" });
    expect(confettiMock).toHaveBeenCalledTimes(5);
    expect(confettiMock.mock.calls[0][0]).toMatchObject({
      particleCount: 50,
    });
    expect(env.fetchMock).toHaveBeenCalledWith(
      "/api/ranking",
      expect.objectContaining({
        body: JSON.stringify({ victory: true }),
      }),
    );
  });
});
