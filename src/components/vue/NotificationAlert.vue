<template>
  <div
    v-if="visible"
    id="t-alert"
    class="alert animate-fade-in fixed inset-x-0 top-16 z-40 place-content-evenly rounded-none shadow-lg backdrop-blur-2xl motion-reduce:animate-none"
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
      <IconNotification class="h-6 w-6 shrink-0 stroke-current" />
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

import IconNotification from "~icons/pixelarticons/notification";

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
