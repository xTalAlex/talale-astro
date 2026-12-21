import confetti from "canvas-confetti";

import { emitAppEvent } from "@src/lib/appEvents";
import { isLogged } from "@src/lib/authStore";

const fire = (particleRatio: number, opts: object) => {
  confetti(
    Object.assign({}, { origin: { y: 0.7 } }, opts, {
      particleCount: Math.floor(200 * particleRatio),
    }),
  );
};

export function celebrateWin() {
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

export async function storeResult(victory: boolean, signal: AbortSignal) {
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
          emitAppEvent("refreshRanking");
        }
      })
      .catch((error) => console.error("Failed to store result", error));
  }
}
