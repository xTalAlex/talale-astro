<template>
  <button
    type="button"
    class="btn btn-secondary btn-ghost btn-xs"
    :disabled="!supported || status !== 'idle'"
    :title="
      supported
        ? undefined
        : 'Registrazione video non supportata da questo browser'
    "
    :aria-busy="status === 'requesting'"
    @click="openSetup"
  >
    <span
      v-if="status === 'requesting'"
      class="loading loading-spinner loading-xs"
      aria-hidden="true"
    />
    <IconCamera v-else class="h-4 w-4 opacity-50" />
    <span>Allega registrazione</span>
  </button>

  <Teleport to="body">
    <div
      v-if="status !== 'idle'"
      class="toast toast-center toast-bottom z-[999]"
    >
      <section
        class="card bg-base-100/95 border-base-300 rounded-box w-[min(34rem,calc(100vw-2rem))] border shadow-2xl backdrop-blur-md"
      >
        <div class="card-body gap-4 p-4">
          <ScreenRecorderSetup
            v-if="status === 'setup'"
            v-model:selected-microphone-id="selectedMicrophoneId"
            v-model:microphone-muted="microphoneMuted"
            :microphones="microphones"
            @start="beginRecording"
            @cancel="reset"
          />

          <div
            v-else-if="status === 'requesting'"
            class="flex items-center gap-3 text-base"
            role="status"
          >
            <span
              class="loading loading-dots loading-lg text-primary"
              aria-hidden="true"
            />
            <span>Preparazione registrazione…</span>
          </div>

          <div
            v-else-if="status === 'recording'"
            class="flex items-center justify-between gap-4"
            role="status"
            aria-live="polite"
          >
            <div class="flex items-center gap-3">
              <span
                class="status animate-pulse"
                :class="isPaused ? 'status-warning' : 'status-error'"
                aria-hidden="true"
              />
              <span
                class="badge font-semibold uppercase"
                :class="isPaused ? 'badge-warning' : 'badge-error'"
                >{{ isPaused ? "PAUSA" : "REC" }}</span
              >
              <kbd class="kbd font-mono text-base tabular-nums"
                >{{ formatDuration(elapsedMs) }} / 10:00</kbd
              >
            </div>
            <div class="card-actions gap-2">
              <button
                type="button"
                class="btn btn-ghost"
                :aria-label="
                  microphoneMuted ? 'Attiva microfono' : 'Silenzia microfono'
                "
                :title="
                  microphoneMuted ? 'Attiva microfono' : 'Silenzia microfono'
                "
                @click="toggleMicrophoneMuted"
              >
                <IconMicOff v-if="microphoneMuted" class="h-5 w-5" />
                <IconMic v-else class="h-5 w-5" />
              </button>
              <button
                type="button"
                class="btn btn-outline"
                @click="togglePause"
              >
                <IconPlay v-if="isPaused" class="h-5 w-5" />
                <IconPause v-else class="h-5 w-5" />
                <span>{{ isPaused ? "Riprendi" : "Pausa" }}</span>
              </button>
              <button
                type="button"
                class="btn btn-error"
                @click="stopRecording"
              >
                <IconStop class="h-5 w-5" />
                <span>Ferma</span>
              </button>
            </div>
          </div>

          <ScreenRecorderPreview
            v-else-if="status === 'preview'"
            v-model:title="title"
            :preview-url="previewUrl"
            :error-message="errorMessage"
            @save="uploadPreview"
            @discard="reset"
          />

          <div
            v-else-if="status === 'uploading'"
            class="flex flex-col gap-2"
            role="status"
          >
            <div class="flex items-center justify-between text-sm">
              <span class="flex items-center gap-2">
                <span
                  class="loading loading-spinner loading-sm"
                  aria-hidden="true"
                />
                Caricamento video…
              </span>
              <span class="tabular-nums opacity-70">{{ uploadPercent }}%</span>
            </div>
            <progress
              class="progress progress-primary w-full"
              :value="uploadPercent"
              max="100"
            />
          </div>

          <div
            v-else-if="status === 'error'"
            class="alert alert-error alert-soft text-sm"
            role="alert"
          >
            <span>{{ errorMessage }}</span>
            <button type="button" class="btn btn-ghost btn-sm" @click="reset">
              Chiudi
            </button>
          </div>
        </div>
      </section>
    </div>
  </Teleport>
</template>

<script setup>
import ScreenRecorderPreview from "@src/components/vue/ScreenRecorderPreview.vue";
import ScreenRecorderSetup from "@src/components/vue/ScreenRecorderSetup.vue";
import { useScreenRecorder } from "@src/lib/screenRecording/useScreenRecorder";
import { formatDuration } from "@src/lib/utils";

import IconCamera from "~icons/pixelarticons/camera-add";
import IconMic from "~icons/pixelarticons/mic";
import IconMicOff from "~icons/pixelarticons/mic-off";
import IconPause from "~icons/pixelarticons/pause";
import IconPlay from "~icons/pixelarticons/play";
import IconStop from "~icons/pixelarticons/stop";

const {
  status,
  supported,
  elapsedMs,
  uploadPercent,
  previewUrl,
  errorMessage,
  title,
  microphones,
  selectedMicrophoneId,
  microphoneMuted,
  isPaused,
  openSetup,
  beginRecording,
  stopRecording,
  toggleMicrophoneMuted,
  togglePause,
  uploadPreview,
  reset,
} = useScreenRecorder();
</script>
