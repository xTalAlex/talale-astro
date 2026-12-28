<template>
  <div class="relative">
    <video
      v-if="snapshot.previewUrl"
      :src="snapshot.previewUrl"
      class="rounded-box bg-neutral aspect-video w-full"
      controls
      playsinline
    ></video>
    <div
      v-if="upload.uploading"
      class="rounded-box bg-neutral/80 absolute inset-0 flex items-center justify-center"
    >
      <div
        class="radial-progress text-primary"
        :style="{ '--value': upload.percent }"
        role="progressbar"
        aria-label="Caricamento registrazione"
        :aria-valuenow="upload.percent"
        aria-valuemin="0"
        aria-valuemax="100"
      >
        {{ upload.percent }}%
      </div>
    </div>
  </div>

  <div class="flex items-center gap-2">
    <button
      v-if="upload.url"
      type="button"
      class="btn btn-sm flex-1"
      :class="copied ? 'btn-success' : 'btn-primary'"
      @click="copyUrl"
    >
      <span class="swap" :class="{ 'swap-active': copied }">
        <span class="swap-off">Copia link</span>
        <span class="swap-on">Link copiato!</span>
      </span>
    </button>
    <button
      v-else
      type="button"
      class="btn btn-success btn-sm flex-1"
      :disabled="upload.uploading"
      :aria-busy="upload.uploading"
      @click="emit('save')"
    >
      <span
        v-if="upload.uploading"
        class="loading loading-spinner loading-xs"
        aria-hidden="true"
      />
      Salva &amp; Copia
    </button>
    <button
      v-if="upload.url"
      type="button"
      class="btn btn-error btn-sm flex-1"
      @click="emit('close')"
    >
      Chiudi
    </button>
    <button
      v-else
      type="button"
      class="btn btn-error btn-sm flex-1"
      :disabled="upload.uploading"
      @click="emit('delete')"
    >
      Elimina
    </button>
  </div>
</template>

<script setup>
import { onBeforeUnmount, ref, watch } from "vue";

const props = defineProps({
  snapshot: { type: Object, required: true },
  upload: { type: Object, required: true },
});

const emit = defineEmits(["save", "delete", "close"]);
const copied = ref(false);
let copiedResetTimer;

const copyUrl = () => {
  console.log(props.upload.url);
  navigator.clipboard?.writeText(props.upload.url).catch(() => undefined);
  copied.value = true;
  clearTimeout(copiedResetTimer);
  copiedResetTimer = setTimeout(() => {
    copied.value = false;
  }, 2000);
};

watch(
  () => props.upload.url,
  (url) => {
    if (url) copyUrl();
  },
  { immediate: true },
);

onBeforeUnmount(() => {
  clearTimeout(copiedResetTimer);
});
</script>
