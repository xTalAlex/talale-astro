<template>
  <div ref="container" class="h-full w-full"></div>
</template>

<script setup>
import { onBeforeUnmount, onMounted, ref } from "vue";

const THREE_URL =
  "https://cdn.jsdelivr.net/npm/vanta@0.5.24/vendor/three.r134.min.js";
const VANTA_URL =
  "https://cdn.jsdelivr.net/npm/vanta@0.5.24/dist/vanta.birds.min.js";

const container = ref(null);
let effect = null;
let disposed = false;

function loadScript(src) {
  return new Promise(function (resolve, reject) {
    const script = document.createElement("script");
    script.src = src;
    script.onload = resolve;
    script.onerror = reject;
    document.head.append(script);
  });
}

async function initBirds() {
  const reducedMotion = window.matchMedia?.(
    "(prefers-reduced-motion: reduce)",
  ).matches;
  const saveData = navigator.connection?.saveData;

  if (container.value && !reducedMotion && !saveData) {
    try {
      await loadScript(THREE_URL);
      await loadScript(VANTA_URL);

      if (!disposed && container.value && window.VANTA) {
        effect = window.VANTA.BIRDS({
          el: container.value,
          mouseControls: true,
          touchControls: true,
          gyroControls: false,
          minHeight: 200.0,
          minWidth: 200.0,
          scale: 1.0,
          scaleMobile: 1.0,
          backgroundColor: 0x1a1b1d,
          color1: 0xff972a,
          color2: 0x69398b,
          colorMode: "lerp",
          birdSize: 2.0,
          wingSpan: 60.0,
          speedLimit: 5.0,
          cohesion: 32.0,
          quantity: 1,
          backgroundAlpha: 0.0,
          separation: 100.0,
          alignment: 1.0,
        });
      }
    } catch {
      console.warn("Unable to load Vanta animation.");
    }
  }
}

onMounted(initBirds);

onBeforeUnmount(() => {
  disposed = true;
  effect?.destroy();
});
</script>
