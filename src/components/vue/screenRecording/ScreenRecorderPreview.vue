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
      Salva
    </button>
    <button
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
defineProps({
  snapshot: { type: Object, required: true },
  upload: { type: Object, required: true },
});

const emit = defineEmits(["save", "delete"]);
</script>
