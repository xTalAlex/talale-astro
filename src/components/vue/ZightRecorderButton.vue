<template>
  <button
    type="button"
    class="btn btn-xs btn-ghost btn-secondary"
    :disabled="loading"
    :aria-busy="loading"
    @click="startRecording"
  >
    <span
      v-if="loading"
      class="loading loading-spinner loading-xs"
      aria-hidden="true"
    />
    <IconCamera v-else class="h-4 w-4 opacity-50" />
    <span>Allega registrazione</span>
  </button>
</template>

<script setup>
import { ref } from "vue";

import { emitAppEvent } from "@src/lib/appEvents";
import { notify } from "@src/lib/notificationStore";

import IconCamera from "~icons/pixelarticons/camera-add";

const ZIGHT_SCRIPT_URL =
  "https://downloads.zight.com/webrecorder/v7.114.0/zight.js";

const props = defineProps({
  apiKey: {
    type: String,
    required: true,
  },
});

const loading = ref(false);
let zightLoader = null;

function loadZight() {
  if (!zightLoader) {
    zightLoader = new Promise(function (resolve, reject) {
      const script = document.createElement("script");
      script.src = ZIGHT_SCRIPT_URL;
      script.onload = resolve;
      script.onerror = reject;
      document.head.append(script);
    });
  }
  return zightLoader;
}

async function startRecording() {
  if (!loading.value) {
    loading.value = true;

    try {
      await loadZight();

      if (window.CloudAppRecorder?.isSupported()) {
        window.CloudAppRecorder.start({
          apiKey: props.apiKey,
          thumbnailOptions: { width: 400, height: 200, playicon: true },
          onCompleted: ({ shareUrl, thumbnailUrl, embedUrl }) => {
            emitAppEvent("videoRecorded", {
              shareUrl,
              thumbnailUrl,
              embedUrl,
            });
          },
        });
      } else {
        notify("Il tuo browser non supporta Zight Recorder.", null, "error");
      }
    } catch {
      notify("Impossibile caricare Zight Recorder.", null, "error");
    } finally {
      loading.value = false;
    }
  }
}
</script>
