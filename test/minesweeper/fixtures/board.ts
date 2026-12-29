import { BOARD_SIZE, BOMB_COUNT } from "@src/scripts/minesweeper/board";

export const BOMB_IDS = Array.from({ length: BOMB_COUNT }, (_, id) => id);

export const SAFE_IDS = Array.from(
  { length: BOARD_SIZE * BOARD_SIZE },
  (_, id) => id,
).filter((id) => !BOMB_IDS.includes(id));

export const cell = (id: number) =>
  document.getElementById(String(id)) as HTMLElement;

export const clickCell = (id: number) => {
  cell(id).click();
};

export const getRefreshButton = () =>
  document.getElementById("refresh") as HTMLButtonElement;
