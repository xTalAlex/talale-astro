<template>
  <div class="flex flex-col gap-4">
    <div class="flex flex-col gap-3 sm:flex-row sm:items-center">
      <button
        type="button"
        class="border-base-300 group rounded-box relative h-24 w-40 shrink-0 overflow-hidden border bg-black"
        aria-label="Apri video a schermo intero"
        title="Apri video a schermo intero"
        @click="openFullscreen"
      >
        <video
          ref="videoEl"
          :src="previewUrl"
          class="h-full w-full object-cover"
          muted
          playsinline
          preload="metadata"
        />
        <span
          class="absolute inset-0 grid place-items-center bg-black/30 text-white transition group-hover:bg-black/50"
        >
          <IconExpand class="h-7 w-7" />
        </span>
      </button>
      <div class="flex min-w-0 flex-1 flex-col gap-2">
        <p class="text-sm opacity-70">Anteprima registrazione</p>
        <button
          type="button"
          class="btn btn-outline btn-sm w-fit"
          @click="openFullscreen"
        >
          <IconExpand class="h-4 w-4" />
          <span>Schermo intero</span>
        </button>
      </div>
    </div>
    <label class="input input-primary w-full">
      <span class="label">Titolo</span>
      <input
        v-model="title"
        type="text"
        class="grow"
        :maxlength="MAX_SCREEN_RECORDING_TITLE_LENGTH"
        placeholder="Titolo video"
        aria-label="Titolo video"
      />
    </label>
    <div class="card-actions justify-end gap-2">
      <button type="button" class="btn btn-ghost" @click="emit('discard')">
        <IconTrash class="h-5 w-5" />
        <span>Elimina</span>
      </button>
      <button type="button" class="btn btn-primary" @click="emit('save')">
        <IconCheck class="h-5 w-5" />
        <span>Salva</span>
      </button>
    </div>
    <div
      v-if="errorMessage"
      class="alert alert-error alert-soft text-sm"
      role="alert"
    >
      <span>{{ errorMessage }}</span>
    </div>
  </div>
</template>

<script setup>
import { ref } from "vue";

import { MAX_SCREEN_RECORDING_TITLE_LENGTH } from "@src/lib/screenRecording/constants";
import { openVideoFullscreen } from "@src/lib/screenRecording/previewFullscreen";

import IconCheck from "~icons/pixelarticons/check";
import IconExpand from "~icons/pixelarticons/expand";
import IconTrash from "~icons/pixelarticons/trash";

defineProps({
  previewUrl: { type: String, required: true },
  errorMessage: { type: String, default: "" },
});
const emit = defineEmits(["save", "discard"]);
const title = defineModel("title", { type: String, default: "" });
const videoEl = ref(null);

function openFullscreen() {
  openVideoFullscreen(videoEl.value);
}
</script>
