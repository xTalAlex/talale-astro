<template>
  <div class="flex items-center gap-2">
    <div class="join">
      <button
        v-if="isIdle"
        type="button"
        class="btn btn-primary btn-sm btn-square join-item"
        :disabled="snapshot.status === 'requesting'"
        :aria-busy="snapshot.status === 'requesting'"
        aria-label="Avvia registrazione"
        title="Avvia registrazione"
        @click="emit('start')"
      >
        <span
          v-if="snapshot.status === 'requesting'"
          class="loading loading-spinner loading-xs"
          aria-hidden="true"
        />
        <IconCircle v-else class="size-4" />
      </button>

      <button
        v-if="!isIdle"
        type="button"
        class="btn btn-error btn-sm btn-square join-item"
        :disabled="snapshot.status === 'stopping'"
        :aria-busy="snapshot.status === 'stopping'"
        aria-label="Termina registrazione"
        title="Termina registrazione"
        @click="emit('stop')"
      >
        <span
          v-if="snapshot.status === 'stopping'"
          class="loading loading-spinner loading-xs"
          aria-hidden="true"
        />
        <IconStop v-else class="size-4" />
      </button>

      <button
        v-if="!isIdle"
        type="button"
        class="btn btn-sm btn-square join-item"
        :class="snapshot.status === 'paused' ? 'btn-warning' : ''"
        :disabled="snapshot.status === 'stopping'"
        :aria-label="
          snapshot.status === 'paused'
            ? 'Riprendi registrazione'
            : 'Pausa registrazione'
        "
        :title="
          snapshot.status === 'paused'
            ? 'Riprendi registrazione'
            : 'Pausa registrazione'
        "
        @click="emit('toggle-pause')"
      >
        <span
          class="swap"
          :class="{ 'swap-active': snapshot.status === 'paused' }"
        >
          <IconPlay class="swap-on size-4" />
          <IconPause class="swap-off size-4" />
        </span>
      </button>

      <button
        type="button"
        class="btn btn-sm btn-square join-item"
        :class="snapshot.microphoneMuted ? 'btn-soft btn-error' : ''"
        :disabled="snapshot.status === 'requesting'"
        :aria-label="
          snapshot.microphoneMuted ? 'Attiva microfono' : 'Disattiva microfono'
        "
        :aria-pressed="snapshot.microphoneMuted"
        :title="
          snapshot.microphoneMuted
            ? 'Microfono disattivato'
            : 'Microfono attivato'
        "
        @click="emit('toggle-mute')"
      >
        <span
          class="swap"
          :class="{ 'swap-active': !snapshot.microphoneMuted }"
        >
          <IconMicOff class="swap-off size-4" />
          <IconMic class="swap-on size-4" />
        </span>
      </button>
    </div>

    <select
      v-if="isIdle"
      class="select select-sm min-w-0 flex-1"
      aria-label="Microfono"
      :value="snapshot.selectedMicrophoneId"
      :disabled="
        snapshot.status === 'requesting' || snapshot.microphonesLoading
      "
      @change="emit('select-microphone', $event.target.value)"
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

    <div
      v-if="!isIdle"
      class="ml-auto flex items-center gap-2 text-lg tabular-nums"
    >
      <span
        class="status"
        :class="
          snapshot.status === 'recording'
            ? 'status-error animate-pulse'
            : 'status-warning'
        "
      />
      <span>{{ formatDuration(snapshot.elapsedMs) }}</span>
    </div>
  </div>

  <div
    class="flex flex-wrap items-center justify-between gap-x-2 gap-y-1 text-xs"
  >
    <p class="opacity-50">Durata max: {{ maxMinutes }} minuti</p>
    <button
      v-if="isIdle && !$isLogged"
      type="button"
      class="link link-hover tooltip tooltip-top text-primary before:max-w-64 before:whitespace-normal"
      data-tip="Se fai il login prima di registrare, potrai gestire i tuoi caricamenti dalla pagina del profilo."
      @click="openLoginModal"
    >
      Login
    </button>
  </div>
</template>

<script setup>
import { useStore } from "@nanostores/vue";
import { computed } from "vue";

import { isLogged } from "@src/lib/authStore";
import { openLoginModal } from "@src/lib/loginModalStore";
import { MAX_SCREEN_RECORDING_DURATION_MS } from "@src/lib/screenRecording/metadata";
import { formatDuration } from "@src/lib/utils";

import IconCircle from "~icons/pixelarticons/circle";
import IconMic from "~icons/pixelarticons/mic";
import IconMicOff from "~icons/pixelarticons/mic-off";
import IconPause from "~icons/pixelarticons/pause";
import IconPlay from "~icons/pixelarticons/play";
import IconStop from "~icons/pixelarticons/stop";

const $isLogged = useStore(isLogged);

const props = defineProps({
  snapshot: {
    type: Object,
    required: true,
  },
});

const isIdle = computed(
  () => !["recording", "paused", "stopping"].includes(props.snapshot.status),
);

const emit = defineEmits([
  "start",
  "toggle-pause",
  "stop",
  "select-microphone",
  "toggle-mute",
]);

const maxMinutes = Math.round(MAX_SCREEN_RECORDING_DURATION_MS / 60_000);
</script>
