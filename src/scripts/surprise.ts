import {
  burst,
  createScene,
  resizeScene,
  updateScene,
} from "@src/lib/surprise/fireworks";

export function initSurprise() {
  const controller = new AbortController();
  const { signal } = controller;
  const canvas = document.getElementById(
    "birthday",
  ) as HTMLCanvasElement | null;
  const ctx = canvas?.getContext("2d");

  let resizeObserver: ResizeObserver | undefined;
  let frameId: number | undefined;

  if (canvas && ctx) {
    const scene = createScene(
      canvas,
      ctx,
      canvas.clientWidth,
      canvas.clientHeight,
    );

    resizeObserver = new ResizeObserver(() => {
      resizeScene(scene, canvas.clientWidth, canvas.clientHeight);
    });
    resizeObserver.observe(canvas);

    const handleBurst = (event: MouseEvent | TouchEvent) => {
      const touch = "touches" in event ? event.touches[0] : undefined;
      const clientX = "clientX" in event ? event.clientX : touch?.clientX;
      const clientY = "clientY" in event ? event.clientY : touch?.clientY;

      if (clientX !== undefined && clientY !== undefined) {
        const rect = canvas.getBoundingClientRect();
        burst(scene, clientX - rect.left, clientY - rect.top);
      }
    };

    document.addEventListener("click", handleBurst, { signal });
    document.addEventListener("touchstart", handleBurst, { signal });

    let previous = performance.now();
    const loop = (now: number) => {
      if (!signal.aborted) {
        const delta = now - previous;
        previous = now;
        updateScene(scene, delta / 1000);
        frameId = requestAnimationFrame(loop);
      }
    };
    frameId = requestAnimationFrame(loop);
  }

  const name = new URLSearchParams(window.location.search).get("name");
  const nameElement = document.getElementById("name");

  if (name && nameElement) {
    nameElement.textContent = name;
    nameElement.dataset.visible = "true";
  }

  return {
    destroy() {
      controller.abort();
      resizeObserver?.disconnect();
      if (frameId !== undefined) cancelAnimationFrame(frameId);
    },
  };
}
