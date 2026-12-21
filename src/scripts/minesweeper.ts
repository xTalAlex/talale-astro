import { adjacentCells } from "@src/lib/utils";

import {
  BOARD_SIZE,
  BOMB_COUNT,
  createBoard,
  getCoordinates,
} from "./minesweeper/board";
import type { Board } from "./minesweeper/board";
import { cycleMarker } from "./minesweeper/markers";
import { celebrateWin, storeResult } from "./minesweeper/result";

export function initMinesweeper() {
  let gameOver = false;
  let checkedCtr = 0;
  let board: Board | undefined;

  const cells = Array.from(document.getElementsByClassName("minesweeper-cell"));
  const refresh = document.getElementById("refresh") as HTMLButtonElement;
  const itemFoundFanfare = document.getElementById(
    "item-found-fanfare",
  ) as HTMLAudioElement;
  const electrodeCry = document.getElementById(
    "electrode-cry",
  ) as HTMLAudioElement;
  const electrodeTemplate = document.getElementById(
    "electrode-template",
  ) as HTMLTemplateElement;
  const magnetTemplate = document.getElementById(
    "magnet-template",
  ) as HTMLTemplateElement;
  const unownTemplate = document.getElementById(
    "unown-template",
  ) as HTMLTemplateElement;
  const controller = new AbortController();
  const { signal } = controller;
  const timers = new Set<ReturnType<typeof setTimeout>>();

  const init = () => {
    gameOver = false;
    checkedCtr = 0;
    board = undefined;
    cells.forEach((cell) => {
      cell.replaceChildren();
      cell.removeAttribute("data-state");
      cell.removeAttribute("data-value");
    });
  };

  init();

  const playAudio = (audio: HTMLAudioElement) => {
    try {
      audio.play();
    } catch {
      // Audio playback can be blocked by the browser.
    }
  };

  const checkCell = (id: number) => {
    var cell = cells[id] as HTMLElement;
    if (!gameOver && cell && cell.innerHTML == "") {
      const activeBoard = board ?? createBoard([id]);
      board = activeBoard;
      if (activeBoard.table[id] == "X") {
        cell.replaceChildren(electrodeTemplate.content.cloneNode(true));
        gameOver = true;
        playAudio(electrodeCry);
        storeResult(false, signal);
        window.dataLayerPush?.({ event: "game_lost" });
        showBombs(id);
      } else {
        cell.textContent = String(activeBoard.table[id]);
        if ((activeBoard.table[id] as number) > 0) {
          cell.dataset.value = String(
            Math.min(activeBoard.table[id] as number, 3),
          );
        }
        checkedCtr++;
        cell.dataset.state = "revealed";
        checkWin();
        if (activeBoard.table[id] == 0) {
          var coordinates = getCoordinates(id);
          adjacentCells(coordinates.col, coordinates.row, BOARD_SIZE).forEach(
            (neighbor) => {
              const adjId = neighbor.col * BOARD_SIZE + neighbor.row;
              if (
                cells[adjId]?.innerHTML == "" &&
                activeBoard.table[adjId] != "X"
              ) {
                checkCell(adjId);
              }
            },
          );
        }
      }
    }
  };

  const showBombs = (excludeId: number) => {
    refresh.disabled = true;
    const bombs = board ? board.bombs : [];
    var remainingBombs = bombs.filter((id) => id != excludeId);
    remainingBombs.forEach((id, i) => {
      let cell = cells[id] as HTMLElement;
      const timer = setTimeout(() => {
        timers.delete(timer);
        cell && cell.replaceChildren(electrodeTemplate.content.cloneNode(true));
        if (i == remainingBombs.length - 1) refresh.disabled = false;
      }, i * 200);
      timers.add(timer);
    });
  };

  const checkWin = () => {
    if (checkedCtr == BOARD_SIZE * BOARD_SIZE - BOMB_COUNT) {
      gameOver = true;
      playAudio(itemFoundFanfare);
      storeResult(true, signal);
      window.dataLayerPush?.({ event: "game_won" });
      celebrateWin();
    }
  };

  refresh.addEventListener("click", init, { signal });
  cells.forEach((cell) => {
    (cell as HTMLElement).addEventListener(
      "click",
      (event: Event) => {
        let et = event.target as HTMLElement;
        if (et.tagName != "IMG") checkCell(Number(et.id));
      },
      { signal },
    );
    (cell as HTMLElement).addEventListener(
      "contextmenu",
      (event: Event) => {
        event.preventDefault();
        const target = event.target as HTMLElement;
        const targetCell =
          target.tagName === "IMG" ? target.parentElement : target;
        if (!gameOver && targetCell?.dataset.state !== "revealed") {
          cycleMarker(target, magnetTemplate, unownTemplate);
        }
      },
      { signal },
    );
  });

  return {
    destroy() {
      controller.abort();
      timers.forEach((timer) => clearTimeout(timer));
      timers.clear();
    },
  };
}
