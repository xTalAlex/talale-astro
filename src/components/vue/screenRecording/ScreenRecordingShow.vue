<template>
  <section class="relative overflow-x-clip">
    <div class="pointer-events-none absolute inset-0 -z-10" aria-hidden="true">
      <div
        class="bg-primary absolute -top-32 -left-24 h-80 w-80 rounded-full opacity-10 blur-3xl"
      />
      <div
        class="bg-secondary absolute top-24 -right-24 h-96 w-96 rounded-full opacity-10 blur-3xl"
      />
    </div>

    <div class="container w-full max-w-6xl px-5 py-6 md:py-8">
      <header class="mb-6 flex flex-wrap items-center justify-between gap-4">
        <div class="flex items-center">
          <a
            id="recordings-link"
            href="/profile/?tab=registrazioni"
            class="btn btn-neutral btn-sm"
            :hidden="!($isAuthLoading ? isAuthenticated : $isLogged)"
          >
            <IconList class="h-4 w-4" />
            Le tue registrazioni
          </a>
          <button
            id="login-button"
            type="button"
            class="btn btn-neutral btn-sm"
            :hidden="$isAuthLoading ? isAuthenticated : $isLogged"
            @click="openLoginModal"
          >
            <IconUser class="h-4 w-4" />
            Accedi
          </button>
        </div>

        <div class="join">
          <button
            id="copy-button"
            type="button"
            class="btn btn-primary btn-sm join-item"
            @click="copyLink"
          >
            <IconCopy class="h-4 w-4" />
            Copia link
          </button>
          <ScreenRecorder
            label="Nuova registrazione"
            icon="camera-add"
            size="sm"
            button-class="join-item"
          />
        </div>
      </header>

      <div class="rounded-box bg-neutral overflow-hidden shadow-2xl">
        <video
          controls
          playsinline
          preload="metadata"
          :src="recording.url"
          class="aspect-video max-h-[70vh] w-full bg-black object-contain"
          :aria-label="`Video: ${recording.title}`"
        />
      </div>

      <div class="mt-6 flex items-start justify-between gap-4">
        <div class="min-w-0">
          <h1 class="mb-4 text-3xl font-bold wrap-break-word">
            {{ recording.title }}
          </h1>
          <div class="flex flex-wrap items-center gap-2">
            <span v-if="recording.owner" class="badge badge-ghost gap-2">
              <span
                class="bg-base-100 grid h-4 w-4 place-items-center overflow-hidden rounded-full"
              >
                <img
                  v-if="recording.owner.image"
                  :src="recording.owner.image"
                  alt=""
                  loading="lazy"
                  class="h-full w-full object-cover"
                />
                <IconUser v-else class="h-4 w-4" />
              </span>
              {{ recording.owner.name }}
            </span>
            <span class="badge badge-ghost gap-2">
              <IconCalendar class="h-4 w-4" />
              {{ formatDate(recording.createdAt) }}
            </span>
          </div>
        </div>

        <div class="flex shrink-0 items-center gap-2"></div>
      </div>
    </div>
  </section>
</template>

<script setup>
import { useStore } from "@nanostores/vue";

import ScreenRecorder from "@src/components/vue/screenRecording/ScreenRecorder.vue";
import { isAuthLoading, isLogged } from "@src/lib/authStore";
import { openLoginModal } from "@src/lib/loginModalStore";
import { notify } from "@src/lib/notificationStore";
import { formatDate } from "@src/lib/utils";

import IconCalendar from "~icons/pixelarticons/calendar";
import IconCopy from "~icons/pixelarticons/copy";
import IconList from "~icons/pixelarticons/list";
import IconUser from "~icons/pixelarticons/user";

defineProps({
  recording: { type: Object, required: true },
  isAuthenticated: { type: Boolean, default: false },
});

const $isLogged = useStore(isLogged);
const $isAuthLoading = useStore(isAuthLoading);

const copyLink = async () => {
  try {
    await navigator.clipboard.writeText(window.location.href);
    notify("Link copiato negli appunti", null, "success");
  } catch {
    notify("Impossibile copiare il link", null, "error");
  }
};
</script>
