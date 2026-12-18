import { isLogged } from "@src/lib/authStore";
import { adjacentCells } from "@src/lib/utils";
import confetti from "canvas-confetti";

export function initMinesweeper() {
  const nBombs = 15;
  const boardSize = 10;
  let gameOver = false;
  let checkedCtr = 0;
  let bombs: number[] = [];
  let table: Array<number | string> = new Array(boardSize * boardSize).fill(0);

  const cells = Array.from(document.getElementsByClassName("minesweeper-cell"));
  const refresh = document.getElementById("refresh") as HTMLButtonElement;
  const itemFoundFanfare = document.getElementById(
    "item-found-fanfare",
  ) as HTMLAudioElement;
  const electrodeCry = document.getElementById(
    "electrode-cry",
  ) as HTMLAudioElement;
  const mineTemplate = document.getElementById(
    "mine-template",
  ) as HTMLTemplateElement;
  const flagTemplate = document.getElementById(
    "flag-template",
  ) as HTMLTemplateElement;
  const unownTemplate = document.getElementById(
    "unown-template",
  ) as HTMLTemplateElement;
  const controller = new AbortController();
  const { signal } = controller;
  const timers = new Set<ReturnType<typeof setTimeout>>();

  const playAudio = (audio: HTMLAudioElement) => {
    try {
      const result = audio?.play();
      result?.catch(() => {});
    } catch (error) {
      console.error("Failed to play audio", error);
    }
  };

  const init = () => {
    gameOver = false;
    checkedCtr = 0;
    bombs = new Array(0);
    table = new Array(boardSize * boardSize).fill(0);
    timers.forEach((timer) => clearTimeout(timer));
    timers.clear();
    refresh.disabled = false;
    cells.forEach((cell) => {
      cell.replaceChildren();
      cell.removeAttribute("data-state");
      cell.removeAttribute("data-value");
    });
    getBombs();
    getHints();
  };

  const getCoordinates = (id: number) => {
    return {
      col: Math.floor(id / boardSize),
      row: id % boardSize,
    };
  };

  const getBombs = () => {
    while (bombs.length < nBombs) {
      var id = Math.floor(Math.random() * (boardSize * boardSize));
      if (bombs.indexOf(id) === -1) {
        bombs.push(id);
        table[id] = "X";
      }
    }
  };

  const getHints = () => {
    bombs.forEach((id) => {
      var adjacent = adjacentCells(
        getCoordinates(id).col,
        getCoordinates(id).row,
        boardSize,
      );
      adjacent.forEach((cell) => {
        const idx = cell.col * boardSize + cell.row;
        if (table[idx] !== "X") {
          table[idx] = (table[idx] as number) + 1;
        }
      });
    });
  };

  init();

  const checkCell = (id: number) => {
    var cell = cells[id] as HTMLElement;
    if (!gameOver && cell && cell.innerHTML == "") {
      if (table[id] == "X") {
        cell.replaceChildren(mineTemplate.content.cloneNode(true));
        gameOver = true;
        playAudio(electrodeCry);
        storeResult(false);
        window.dataLayerPush?.({ event: "game_lost" });
        showBombs(id);
      } else {
        cell.textContent = String(table[id]);
        if ((table[id] as number) > 0) {
          cell.dataset.value = String(Math.min(table[id] as number, 3));
        }
        checkedCtr++;
        cell.dataset.state = "revealed";
        checkWin();
        if (table[id] == 0) {
          var coordinates = getCoordinates(id);
          adjacentCells(coordinates.col, coordinates.row, boardSize).forEach(
            (cell) => {
              const adjId = cell.col * boardSize + cell.row;
              if (cells[adjId]?.innerHTML == "" && table[adjId] != "X") {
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
    var remainingBombs = bombs.filter((id) => id != excludeId);
    remainingBombs.forEach((id, i) => {
      let cell = cells[id] as HTMLElement;
      const timer = setTimeout(() => {
        timers.delete(timer);
        cell && cell.replaceChildren(mineTemplate.content.cloneNode(true));
        if (i == remainingBombs.length - 1) refresh.disabled = false;
      }, i * 200);
      timers.add(timer);
    });
  };

  const checkWin = () => {
    if (checkedCtr >= boardSize * boardSize - nBombs) {
      gameOver = true;
      playAudio(itemFoundFanfare);
      storeResult(true);
      window.dataLayerPush?.({ event: "game_won" });
      fire(0.25, {
        spread: 26,
        startVelocity: 55,
      });
      fire(0.2, {
        spread: 60,
      });
      fire(0.35, {
        spread: 100,
        decay: 0.91,
        scalar: 0.8,
      });
      fire(0.1, {
        spread: 120,
        startVelocity: 25,
        decay: 0.92,
        scalar: 1.2,
      });
      fire(0.1, {
        spread: 120,
        startVelocity: 45,
      });
    }
  };

  const fire = (particleRatio: number, opts: object) => {
    confetti(
      Object.assign({}, { origin: { y: 0.7 } }, opts, {
        particleCount: Math.floor(200 * particleRatio),
      }),
    );
  };

  refresh.addEventListener("click", init, { signal });
  cells.forEach((cell) => {
    (cell as HTMLElement).addEventListener(
      "click",
      (event: Event) => {
        const targetCell = event.currentTarget as HTMLElement;
        checkCell(Number(targetCell.id));
      },
      { signal },
    );
    (cell as HTMLElement).addEventListener(
      "contextmenu",
      (event: Event) => {
        event.preventDefault();
        const targetCell = event.currentTarget as HTMLElement;
        if (gameOver || targetCell.dataset.state === "revealed") return;

        const marker = targetCell.querySelector<HTMLElement>("img[data-kind]");
        if (marker?.dataset.kind === "unown") {
          targetCell.replaceChildren();
        } else if (marker?.dataset.kind === "flag") {
          targetCell.replaceChildren(unownTemplate.content.cloneNode(true));
        } else if (!marker && targetCell.innerHTML === "") {
          targetCell.replaceChildren(flagTemplate.content.cloneNode(true));
        }
      },
      { signal },
    );
  });

  const storeResult = async (victory: boolean) => {
    if (isLogged.get()) {
      await fetch("/api/ranking", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          victory: victory,
        }),
      })
        .then((res) => {
          if (!signal.aborted) {
            if (!res.ok) console.error("Failed to store result", res.status);
            document.dispatchEvent(new CustomEvent("refreshRanking"));
          }
        })
        .catch((error) => console.error("Failed to store result", error));
    }
  };

  return {
    destroy() {
      controller.abort();
      timers.forEach((timer) => clearTimeout(timer));
      timers.clear();
    },
  };
}
