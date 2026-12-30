<template>
  <div>
    <div class="card card-sm">
      <div class="card-body h-96">
        <div
          v-if="isLoading"
          class="flex flex-1 items-center justify-center"
          role="status"
          aria-label="Caricamento registrazioni"
        >
          <span class="loading loading-spinner loading-lg" />
        </div>

        <div
          v-else-if="errorMessage"
          class="flex flex-1 items-center justify-center text-center"
        >
          <div class="alert alert-error alert-soft mx-auto w-fit max-w-md">
            <span>{{ errorMessage }}</span>
          </div>
        </div>

        <div
          v-else-if="recordings.length === 0"
          class="flex flex-1 flex-col items-center justify-center gap-4 text-center"
        >
          <div class="text-center text-lg font-medium opacity-50">
            Nessuna registrazione disponibile.
          </div>
          <ScreenRecorder size="sm" />
        </div>

        <template v-else>
          <div class="rounded-box min-h-0 flex-1 overflow-auto">
            <table class="table-sm table">
              <thead>
                <tr class="text-center">
                  <th class="text-left">Titolo</th>
                  <th>Durata</th>
                  <th v-if="isAdmin">Utente</th>
                  <th>Data</th>
                  <th class="text-right">Azioni</th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="recording in recordings" :key="recording.id">
                  <td>
                    <div
                      class="overflow-hidden font-medium text-ellipsis whitespace-nowrap"
                    >
                      {{ recording.title }}
                    </div>
                  </td>

                  <td class="text-center">
                    <div>
                      {{ formatDuration(recording.durationMs) }}
                    </div>
                    <div class="badge badge-xs">
                      {{ formatFileSize(recording.sizeBytes) }}
                    </div>
                  </td>

                  <td v-if="isAdmin">
                    <div v-if="recording.user" class="grid place-items-center">
                      <div
                        class="tooltip tooltip-top"
                        :data-tip="recording.user.name ?? '-'"
                      >
                        <div class="avatar">
                          <div
                            class="mask bg-base-content/10 grid h-8 w-8 place-items-center mask-circle"
                          >
                            <img
                              v-if="recording.user.image"
                              :src="recording.user.image"
                              :alt="recording.user.name"
                            />
                            <IconUser
                              v-else
                              class="h-4 w-4"
                              aria-hidden="true"
                            />
                          </div>
                        </div>
                      </div>
                    </div>
                    <div v-else class="text-center">-</div>
                  </td>

                  <td class="text-center whitespace-nowrap">
                    {{ formatDate(recording.createdAt) }}
                  </td>

                  <td>
                    <div class="grid">
                      <button
                        v-if="recording.status === 'ready'"
                        type="button"
                        class="btn btn-primary btn-xs place-self-end"
                        @click="openRecording(recording)"
                      >
                        Mostra
                      </button>
                      <div
                        v-else-if="
                          recording.status === 'pending' || !recording.status
                        "
                        class="loading loading-spinner text-secondary loading-xs place-self-center"
                        title="Elaborazione in corso"
                      ></div>
                    </div>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>

          <div class="mt-10 flex shrink-0 flex-wrap items-center justify-end">
            <ScreenRecorder />
          </div>
        </template>
      </div>
    </div>
  </div>
</template>

<script setup>
import { useStore } from "@nanostores/vue";
import { computed, onBeforeUnmount, onMounted, ref } from "vue";

import ScreenRecorder from "@src/components/vue/screenRecording/ScreenRecorder.vue";
import { onAppEvent } from "@src/lib/appEvents";
import { userInfo } from "@src/lib/authStore";
import { formatDate, formatDuration, formatFileSize } from "@src/lib/utils";

import IconUser from "~icons/pixelarticons/user";

const $userInfo = useStore(userInfo);
const isAdmin = computed(() => Boolean($userInfo.value.isAdmin));

const recordings = ref([]);
const isLoading = ref(true);
const errorMessage = ref("");
let unsubscribeVideoRecorded = () => {};

const loadRecordings = async () => {
  isLoading.value = true;
  errorMessage.value = "";

  try {
    const response = await fetch("/api/screen-recordings");
    const payload = await response.json().catch(() => null);

    if (!response.ok || !payload?.data) {
      errorMessage.value =
        payload?.error || "Impossibile caricare le registrazioni.";
    } else {
      recordings.value = payload.data.recordings ?? [];
    }
  } catch {
    errorMessage.value = "Impossibile caricare le registrazioni.";
  } finally {
    isLoading.value = false;
  }
};

const openRecording = (recording) => {
  if (recording.url) {
    window.open(recording.url, "_blank", "noopener,noreferrer");
  }
};

onMounted(() => {
  loadRecordings();
  unsubscribeVideoRecorded = onAppEvent("videoRecorded", () => {
    loadRecordings();
  });
});

onBeforeUnmount(() => {
  unsubscribeVideoRecorded();
});
</script>
