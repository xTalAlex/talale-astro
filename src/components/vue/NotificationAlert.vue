<template>
  <div
    v-if="visible"
    id="t-alert"
    class="alert animate__animated animate__fadeIn fixed inset-x-0 top-16 z-40 place-content-evenly rounded-none shadow-lg backdrop-blur-2xl"
    :class="{
      'alert-info text-info-content': currentStyle === 'info',
      'alert-success text-success-content': currentStyle === 'success',
      'alert-error text-error-content': currentStyle === 'error',
      'alert-warning text-warning-content': currentStyle === 'warning',
      'bg-primary text-primary-content': currentStyle === 'primary',
      'bg-secondary text-secondary-content': currentStyle === 'secondary',
      'bg-accent text-accent-content': currentStyle === 'accent',
    }"
    role="alert"
  >
    <div>
      <svg
        class="h-6 w-6 shrink-0 stroke-current"
        xmlns="http://www.w3.org/2000/svg"
        viewBox="0 0 24 24"
      >
        <path
          fill="currentColor"
          d="M14 4V2h-4v2H5v2h14V4zm5 12H5v-4H3v6h5v4h2v-4h4v2h-4v2h6v-4h5v-6h-2V6h-2v8h2zM5 6v8h2V6z"
        />
      </svg>
    </div>
    <div class="mx-auto max-w-sm text-center">
      <h3 v-if="title" id="t-alert-title" class="text-base font-bold">
        {{ title }}
      </h3>
      <div id="t-alert-message" class="mt-1 text-sm font-semibold">
        {{ message }}
      </div>
    </div>
    <div>
      <button
        id="t-alert-close"
        class="btn btn-neutral btn-xs uppercase"
        type="button"
        @click="close"
      >
        &times;
      </button>
    </div>
  </div>
</template>

<script setup>
import { useStore } from "@nanostores/vue";
import { computed, onBeforeUnmount, ref, watch } from "vue";

import { clearNotification, notification } from "@src/lib/notificationStore";

const $notification = useStore(notification);
const visible = ref(false);
let autoCloseTimer;

const title = computed(() => $notification.value?.title ?? "");
const message = computed(() => $notification.value?.message ?? "");
const currentStyle = computed(() => $notification.value?.style ?? "info");

function hide() {
  clearTimeout(autoCloseTimer);
  visible.value = false;
}

function close() {
  hide();
  if (notification.get() !== null) {
    clearNotification();
  }
}

watch(
  $notification,
  (value) => {
    if (value && value.message) {
      clearTimeout(autoCloseTimer);
      visible.value = true;
      autoCloseTimer = setTimeout(close, 10000);
    } else if (!value) {
      hide();
    }
  },
  { immediate: true },
);

onBeforeUnmount(() => {
  clearTimeout(autoCloseTimer);
});
</script>
