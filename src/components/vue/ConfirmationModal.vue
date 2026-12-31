<template>
  <dialog
    ref="dialog"
    class="modal"
    :aria-labelledby="
      $confirmationRequest ? 'confirmation-modal-title' : undefined
    "
    :aria-describedby="
      $confirmationRequest?.description
        ? 'confirmation-modal-description'
        : undefined
    "
    @close="resolveConfirmation(false)"
  >
    <template v-if="$confirmationRequest">
      <div class="modal-box">
        <h2 id="confirmation-modal-title" class="text-lg font-bold">
          {{ $confirmationRequest.title }}
        </h2>
        <p
          v-if="$confirmationRequest.description"
          id="confirmation-modal-description"
          class="py-4"
        >
          {{ $confirmationRequest.description }}
        </p>
        <div class="modal-action">
          <button
            type="button"
            class="btn btn-ghost"
            @click="resolveConfirmation(false)"
          >
            Annulla
          </button>
          <button
            autofocus
            type="button"
            class="btn"
            :class="{
              'btn-error': $confirmationRequest.theme === 'error',
              'btn-warning': $confirmationRequest.theme === 'warning',
              'btn-success': $confirmationRequest.theme === 'success',
              'btn-primary': $confirmationRequest.theme === 'primary',
              'btn-secondary': $confirmationRequest.theme === 'secondary',
            }"
            @click="resolveConfirmation(true)"
          >
            {{ $confirmationRequest.confirmLabel }}
          </button>
        </div>
      </div>
      <form method="dialog" class="modal-backdrop">
        <button type="submit">Chiudi</button>
      </form>
    </template>
  </dialog>
</template>

<script setup>
import { useStore } from "@nanostores/vue";
import { ref, watch } from "vue";

import {
  confirmationRequest,
  resolveConfirmation,
} from "@src/lib/confirmationModalStore";

const $confirmationRequest = useStore(confirmationRequest);
const dialog = ref(null);

watch(
  $confirmationRequest,
  (value) => {
    if (value && dialog.value && !dialog.value.open) {
      dialog.value.showModal();
      dialog.value.querySelector("[autofocus]")?.focus();
    } else if (!value && dialog.value?.open) {
      dialog.value.close();
    }
  },
  { flush: "post" },
);
</script>
