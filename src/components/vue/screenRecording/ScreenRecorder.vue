<template>
  <span
    class="inline-flex"
    :class="{ 'tooltip tooltip-top': snapshot.recordingSupported === false }"
    :data-tip="
      snapshot.recordingSupported === false
        ? 'La registrazione dello schermo non è supportata in questo browser.'
        : undefined
    "
  >
    <button
      type="button"
      class="btn btn-secondary disabled:bg-secondary disabled:text-secondary-content disabled:border-secondary disabled:opacity-50"
      :class="[sizeClasses.button, buttonClass]"
      :disabled="open || snapshot.recordingSupported === false"
      :aria-busy="open"
      :aria-label="
        snapshot.recordingSupported === false
          ? 'La registrazione dello schermo non è supportata in questo browser.'
          : undefined
      "
      @click="toggleOpen()"
    >
      <span
        v-if="open"
        class="loading loading-spinner mr-1"
        :class="sizeClasses.spinner"
        aria-hidden="true"
      />
      <IconCamera
        v-else-if="icon === 'camera-add'"
        :class="[sizeClasses.icon, 'mr-1 shrink-0 opacity-50']"
      />
      <IconVideo
        v-else
        :class="[sizeClasses.icon, 'mr-1 shrink-0 opacity-50']"
      />
      <span>{{ label }}</span>
    </button>
  </span>

  <Teleport v-if="open" to="main">
    <div
      class="fixed inset-x-4 bottom-4 z-50 mx-auto sm:w-full"
      :class="snapshot.status === 'stopped' ? 'max-w-md' : 'max-w-xs'"
    >
      <div class="card card-sm bg-base-100 text-base-content w-full shadow-2xl">
        <div class="card-body gap-4">
          <div class="flex items-center justify-between gap-2">
            <h3 class="card-title text-sm">Registrazione schermo</h3>
            <button
              type="button"
              class="btn btn-ghost btn-error btn-xs btn-circle"
              :disabled="closeButtonAttributes.disabled"
              :aria-label="closeButtonAttributes.label"
              :title="closeButtonAttributes.label"
              @click="handleClose"
            >
              <IconPower class="size-4" />
            </button>
          </div>

          <ScreenRecorderControls
            v-if="snapshot.status !== 'stopped'"
            :snapshot="snapshot"
            @start="handleStart"
            @toggle-pause="togglePause"
            @stop="stop"
            @select-microphone="setSelectedMicrophoneId"
            @toggle-mute="toggleMicrophoneMuted"
          />

          <ScreenRecorderPreview
            v-else
            :snapshot="snapshot"
            :upload="upload"
            @save="handleSave"
            @delete="discard()"
            @close="handleClose"
          />
        </div>
      </div>
    </div>
  </Teleport>
</template>

<script setup>
import { computed, ref, watch } from "vue";

import { getDefaultRecordingTitle } from "@src/lib/screenRecording/metadata";
import { useScreenRecorder } from "@src/lib/screenRecording/useScreenRecorder";

import ScreenRecorderControls from "./ScreenRecorderControls.vue";
import ScreenRecorderPreview from "./ScreenRecorderPreview.vue";

import IconCamera from "~icons/pixelarticons/camera-add";
import IconPower from "~icons/pixelarticons/power";
import IconVideo from "~icons/pixelarticons/video";

const props = defineProps({
  label: {
    type: String,
    default: "Nuova registrazione",
  },
  icon: {
    type: String,
    default: "video",
  },
  size: {
    type: String,
    default: "md",
  },
  buttonClass: {
    type: String,
    default: "",
  },
});

const SIZE_CLASSES = {
  xs: { button: "btn-xs", spinner: "loading-xs", icon: "size-4" },
  sm: { button: "btn-sm", spinner: "loading-sm", icon: "size-5" },
  md: { button: "btn-md", spinner: "loading-md", icon: "size-6" },
  lg: { button: "btn-lg", spinner: "loading-lg", icon: "size-7" },
};

const sizeClasses = computed(() => SIZE_CLASSES[props.size] ?? SIZE_CLASSES.xs);

const {
  snapshot,
  upload,
  uploadPreview,
  loadMicrophones,
  start,
  stop,
  togglePause,
  setSelectedMicrophoneId,
  toggleMicrophoneMuted,
  discard,
} = useScreenRecorder();

const open = ref(false);

const closeButtonAttributes = computed(() => {
  let control = { disabled: false, label: "Chiudi" };
  if (
    ["requesting", "recording", "paused", "stopping"].includes(
      snapshot.value.status,
    )
  ) {
    control = {
      disabled: true,
      label: "Termina la registrazione per chiudere",
    };
  } else if (upload.uploading) {
    control = {
      disabled: true,
      label: "Caricamento in corso",
    };
  }
  return control;
});

watch(
  () => snapshot.value.status,
  (status) => {
    if (status === "error") {
      discard();
    }
  },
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

const handleStart = async () => {
  const started = await start();
  if (!started) {
    toggleOpen(false);
  }
};

const handleClose = () => {
  if (snapshot.value.status === "stopped") {
    discard();
    toggleOpen(false);
  } else if (
    !["requesting", "recording", "paused", "stopping"].includes(
      snapshot.value.status,
    )
  ) {
    toggleOpen(false);
  }
};

const handleSave = async () => {
  await uploadPreview(getDefaultRecordingTitle());
};
</script>
