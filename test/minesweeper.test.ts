import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import Minesweeper from "@src/components/Minesweeper.astro";
import { initMinesweeper } from "@src/scripts/minesweeper";
import {
  BOARD_SIZE,
  BOMB_COUNT,
  createBoardFromBombs,
} from "@src/scripts/minesweeper/board";

import { cleanupAfterEach, renderAstroComponentToBody } from "./helpers";

cleanupAfterEach();

const confettiMock = vi.hoisted(() => vi.fn());
const createBoardMock = vi.hoisted(() => vi.fn());

vi.mock("canvas-confetti", () => ({ default: confettiMock }));

vi.mock("@src/scripts/minesweeper/board", async (importOriginal) => {
  const actual =
    await importOriginal<typeof import("@src/scripts/minesweeper/board")>();
  return { ...actual, createBoard: createBoardMock };
});

const BOMB_IDS = Array.from({ length: BOMB_COUNT }, (_, id) => id);
const SAFE_IDS = Array.from(
  { length: BOARD_SIZE * BOARD_SIZE },
  (_, id) => id,
).filter((id) => !BOMB_IDS.includes(id));

const cell = (id: number) => document.getElementById(String(id)) as HTMLElement;

const clickCell = (id: number) => {
  cell(id).click();
};

const rightClick = (element: Element) => {
  const event = new MouseEvent("contextmenu", {
    bubbles: true,
    cancelable: true,
  });
  element.dispatchEvent(event);
  return event;
};

describe("minesweeper", () => {
  let minesweeperInstance: { destroy(): void } | undefined;
  let dataLayerPush: ReturnType<typeof vi.fn>;
  let fetchMock: ReturnType<typeof vi.fn>;
  let playAudio: ReturnType<typeof vi.spyOn>;
  let authStore: typeof import("@src/lib/authStore");

  beforeEach(async () => {
    createBoardMock.mockImplementation(() => createBoardFromBombs(BOMB_IDS));
    await renderAstroComponentToBody(Minesweeper);

    dataLayerPush = vi.fn();
    vi.stubGlobal("dataLayerPush", dataLayerPush);

    fetchMock = vi.fn().mockResolvedValue({ ok: true, status: 200 });
    vi.stubGlobal("fetch", fetchMock);

    authStore = await import("@src/lib/authStore");
    authStore.isLogged.set(false);

    playAudio = vi
      .spyOn(HTMLMediaElement.prototype, "play")
      .mockResolvedValue(undefined);

    minesweeperInstance = initMinesweeper();
  });

  afterEach(() => {
    minesweeperInstance?.destroy();
    minesweeperInstance = undefined;
  });

  it("reveals hints and floods connected empty cells", () => {
    clickCell(15);
    expect(cell(15).textContent).toBe("4");
    expect(cell(15).dataset.value).toBe("3");
    expect(cell(15).dataset.state).toBe("revealed");

    clickCell(99);
    expect(cell(99).dataset.state).toBe("revealed");
    expect(cell(98).dataset.state).toBe("revealed");
    expect(cell(0).dataset.state).toBeUndefined();
  });

  it("does not create the board before the first left click", () => {
    expect(createBoardMock).not.toHaveBeenCalled();

    rightClick(cell(50));
    expect(createBoardMock).not.toHaveBeenCalled();

    (document.getElementById("refresh") as HTMLButtonElement).click();
    expect(createBoardMock).not.toHaveBeenCalled();

    clickCell(15);
    expect(createBoardMock).toHaveBeenCalledTimes(1);
    expect(createBoardMock).toHaveBeenCalledWith([15]);
    expect(cell(15).dataset.state).toBe("revealed");
  });

  it("reveals an electrode on a bomb, shows the other bombs and stores the loss", () => {
    authStore.isLogged.set(true);
    vi.useFakeTimers();

    clickCell(15);
    clickCell(0);

    expect(cell(0).querySelector('img[data-kind="electrode"]')).not.toBeNull();
    expect(playAudio).toHaveBeenCalledTimes(1);
    expect(playAudio.mock.contexts[0]).toBe(
      document.getElementById("electrode-cry"),
    );
    expect(dataLayerPush).toHaveBeenCalledWith({ event: "game_lost" });
    expect(
      (document.getElementById("refresh") as HTMLButtonElement).disabled,
    ).toBe(true);
    expect(fetchMock).toHaveBeenCalledWith(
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
    expect(
      (document.getElementById("refresh") as HTMLButtonElement).disabled,
    ).toBe(false);
  });

  it("does not replace revealed cells with markers", () => {
    clickCell(15);
    clickCell(99);

    const hintEvent = rightClick(cell(15));
    expect(hintEvent.defaultPrevented).toBe(true);
    expect(cell(15).textContent).toBe("4");
    expect(cell(15).querySelector("img")).toBeNull();
    expect(cell(15).dataset.state).toBe("revealed");

    rightClick(cell(99));
    expect(cell(99).querySelector("img")).toBeNull();
    expect(cell(99).dataset.state).toBe("revealed");
  });

  it("cycles magnet and unown markers on right click and removes them", () => {
    rightClick(cell(50));
    expect(cell(50).querySelector('img[data-kind="magnet"]')).not.toBeNull();

    const magnet = cell(50).querySelector('img[data-kind="magnet"]')!;
    rightClick(magnet);
    expect(cell(50).querySelector('img[data-kind="unown"]')).not.toBeNull();
    expect(cell(50).querySelector('img[data-kind="magnet"]')).toBeNull();

    const unown = cell(50).querySelector('img[data-kind="unown"]')!;
    const event = rightClick(unown);
    expect(event.defaultPrevented).toBe(true);
    expect(cell(50).children).toHaveLength(0);

    rightClick(cell(50));
    rightClick(cell(50));
    expect(cell(50).querySelector('img[data-kind="unown"]')).not.toBeNull();
    rightClick(cell(50));
    expect(cell(50).children).toHaveLength(0);
  });

  it("wins when the last safe cell was marked and then unmarked", () => {
    const lastSafe = 99;
    rightClick(cell(lastSafe));
    for (const id of SAFE_IDS.filter((id) => id !== lastSafe)) clickCell(id);

    expect(
      cell(lastSafe).querySelector('img[data-kind="magnet"]'),
    ).not.toBeNull();
    expect(dataLayerPush).not.toHaveBeenCalledWith({ event: "game_won" });

    rightClick(cell(lastSafe));
    expect(
      cell(lastSafe).querySelector('img[data-kind="unown"]'),
    ).not.toBeNull();
    rightClick(cell(lastSafe));
    expect(cell(lastSafe).children).toHaveLength(0);
    clickCell(lastSafe);

    expect(dataLayerPush).toHaveBeenCalledWith({ event: "game_won" });
  });

  it("continues the loss flow when audio playback fails", () => {
    playAudio.mockImplementationOnce(() => {
      throw new Error("audio blocked");
    });

    clickCell(15);
    expect(() => clickCell(0)).not.toThrow();
    expect(
      (document.getElementById("refresh") as HTMLButtonElement).disabled,
    ).toBe(true);
  });

  it("wins when all safe cells are revealed", () => {
    authStore.isLogged.set(true);

    for (const id of SAFE_IDS) clickCell(id);

    expect(playAudio).toHaveBeenCalledTimes(1);
    expect(playAudio.mock.contexts[0]).toBe(
      document.getElementById("item-found-fanfare"),
    );
    expect(dataLayerPush).toHaveBeenCalledWith({ event: "game_won" });
    expect(confettiMock).toHaveBeenCalledTimes(5);
    expect(confettiMock.mock.calls[0][0]).toMatchObject({
      particleCount: 50,
    });
    expect(fetchMock).toHaveBeenCalledWith(
      "/api/ranking",
      expect.objectContaining({
        body: JSON.stringify({ victory: true }),
      }),
    );
  });

  it("resets revealed and marked cells and regenerates the board on next click", () => {
    expect(createBoardMock).not.toHaveBeenCalled();

    clickCell(15);
    expect(createBoardMock).toHaveBeenCalledTimes(1);
    rightClick(cell(20));
    expect(cell(15).dataset.state).toBe("revealed");
    expect(cell(20).children).toHaveLength(1);

    (document.getElementById("refresh") as HTMLButtonElement).click();

    expect(createBoardMock).toHaveBeenCalledTimes(1);
    expect(cell(15).textContent).toBe("");
    expect(cell(15).children).toHaveLength(0);
    expect(cell(15).dataset.state).toBeUndefined();
    expect(cell(20).children).toHaveLength(0);

    clickCell(20);
    expect(createBoardMock).toHaveBeenCalledTimes(2);
    expect(createBoardMock).toHaveBeenLastCalledWith([20]);
  });
});
