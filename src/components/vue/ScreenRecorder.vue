<template>
  <button
    type="button"
    class="btn btn-xs btn-secondary disabled:bg-secondary disabled:text-secondary-content disabled:border-secondary disabled:opacity-50"
    :disabled="loading || open"
    :aria-busy="loading || open"
    @click="toggleOpen()"
  >
    <span
      v-if="loading || open"
      class="loading loading-spinner loading-xs"
      aria-hidden="true"
    />
    <IconCamera v-else class="h-4 w-4 opacity-50" />
    <span>Allega registrazione</span>
  </button>

  <Teleport v-if="open" to="main">
    <div class="fixed inset-x-4 bottom-4 z-50 mx-auto max-w-xs sm:w-full">
      <div class="card card-sm bg-base-100 text-base-content w-full shadow-2xl">
        <div class="card-body gap-4">
          <div class="flex items-center justify-between gap-2">
            <h3 class="card-title text-sm">Registra schermo</h3>
            <button
              type="button"
              class="btn btn-ghost btn-error btn-xs btn-circle"
              aria-label="Chiudi"
              @click="toggleOpen(false)"
            >
              <IconPower class="size-4" />
            </button>
          </div>

          <div class="flex items-center gap-2">
            <button
              type="button"
              class="btn btn-primary btn-sm btn-square"
              :disabled="loading"
              :aria-busy="loading"
              aria-label="Avvia registrazione"
              title="Avvia registrazione"
              @click="handleStart"
            >
              <span
                v-if="loading"
                class="loading loading-spinner loading-xs"
                aria-hidden="true"
              />
              <IconCircle v-else class="size-4" />
            </button>

            <div class="join min-w-0 flex-1">
              <button
                type="button"
                class="btn btn-sm btn-square join-item"
                :class="{
                  'btn-soft btn-error': snapshot.microphoneMuted,
                  'btn-ghost': !snapshot.microphoneMuted,
                }"
                :aria-label="
                  snapshot.microphoneMuted
                    ? 'Attiva microfono'
                    : 'Disattiva microfono'
                "
                :aria-pressed="snapshot.microphoneMuted"
                @click="toggleMicrophoneMuted()"
              >
                <IconMicOff v-if="snapshot.microphoneMuted" class="size-4" />
                <IconMic v-else class="size-4" />
              </button>

              <select
                class="select select-sm join-item min-w-0 flex-1"
                aria-label="Microfono"
                :value="snapshot.selectedMicrophoneId"
                :disabled="snapshot.microphonesLoading"
                @change="onMicrophoneChange"
              >
                <option value="">Microfono predefinito</option>
                <option
                  v-for="microphone in snapshot.microphones"
                  :key="microphone.deviceId"
                  :value="microphone.deviceId"
                >
                  {{ microphone.label }}
                </option>
              </select>
            </div>
          </div>

          <p class="text-xs opacity-50">
            Durata massima: {{ maxDurationMinutes }} minuti
          </p>
        </div>
      </div>
    </div>
  </Teleport>

  <!--
    @todo:
    - session controls: pause, stop, elapsed time
    - finalization: video preview (optimized size for reproduction), confirm, retry, delete.
    - auto-generate recording title (timestamp + textual prefix)
    - instead of waiting for start to report unusupported browser, do it beforehand by disabling the button and showing a tooltip.
  -->
</template>

<script setup>
import { computed, ref } from "vue";

import { MAX_SCREEN_RECORDING_DURATION_MS } from "@src/lib/screenRecording/metadata";
import { useScreenRecorder } from "@src/lib/screenRecording/useScreenRecorder";

import IconCamera from "~icons/pixelarticons/camera-add";
import IconCircle from "~icons/pixelarticons/circle";
import IconMic from "~icons/pixelarticons/mic";
import IconMicOff from "~icons/pixelarticons/mic-off";
import IconPause from "~icons/pixelarticons/pause";
import IconPower from "~icons/pixelarticons/power";
import IconStop from "~icons/pixelarticons/stop";

const {
  snapshot,
  loadMicrophones,
  start,
  setSelectedMicrophoneId,
  toggleMicrophoneMuted,
} = useScreenRecorder();

const open = ref(false);
const loading = computed(() => snapshot.value.status === "requesting");

const maxDurationMinutes = computed(() =>
  Math.round(MAX_SCREEN_RECORDING_DURATION_MS / 60000),
);

const toggleOpen = (forcedValue = null) => {
  if (forcedValue !== null) {
    open.value = forcedValue;
  } else {
    open.value = !open.value;
  }
  if (open.value) {
    loadMicrophones();
  }
};

const onMicrophoneChange = (event) => {
  setSelectedMicrophoneId(event.target.value);
};

const handleStart = async () => {
  const started = await start();
  if (!started) {
    toggleOpen(false);
  }
};
</script>
