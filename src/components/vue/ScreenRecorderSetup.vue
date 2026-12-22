<template>
  <div class="flex flex-col gap-4">
    <fieldset class="fieldset">
      <legend class="fieldset-legend">Microfono</legend>
      <select
        v-model="selectedMicrophoneId"
        class="select select-primary w-full"
        aria-label="Microfono"
      >
        <option value="">Predefinito</option>
        <option
          v-for="mic in microphones"
          :key="mic.deviceId"
          :value="mic.deviceId"
        >
          {{ mic.label }}
        </option>
      </select>
    </fieldset>
    <div class="flex flex-wrap items-center justify-between gap-3">
      <label class="label cursor-pointer gap-2">
        <input
          v-model="microphoneMuted"
          type="checkbox"
          class="toggle toggle-primary"
        />
        <span class="label-text">Microfono muto</span>
      </label>
      <div class="card-actions gap-2">
        <button type="button" class="btn btn-ghost" @click="emit('cancel')">
          Annulla
        </button>
        <button type="button" class="btn btn-primary" @click="emit('start')">
          <IconMic class="h-5 w-5" />
          <span>Avvia registrazione</span>
        </button>
      </div>
    </div>
  </div>
</template>

<script setup>
import IconMic from "~icons/pixelarticons/mic";

defineProps({
  microphones: { type: Array, required: true },
});
const emit = defineEmits(["start", "cancel"]);
const selectedMicrophoneId = defineModel("selectedMicrophoneId", {
  type: String,
  default: "",
});
const microphoneMuted = defineModel("microphoneMuted", {
  type: Boolean,
  default: false,
});
</script>
