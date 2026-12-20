<template>
  <div class="space-y-4">
    <div
      v-if="alert"
      id="reset-alert"
      role="alert"
      class="alert alert-soft mx-auto w-fit"
      :class="{
        'alert-error text-error-content': alert.status === 'error',
        'alert-success text-success-content': alert.status === 'success',
      }"
    >
      <span id="reset-alert-message">{{ alert.message }}</span>
    </div>

    <form
      v-if="formVisible"
      id="reset-form"
      class="space-y-4"
      @submit.prevent="handleSubmit"
    >
      <label class="input input-primary flex w-full items-center gap-2">
        <svg
          class="h-4 w-4 opacity-50"
          xmlns="http://www.w3.org/2000/svg"
          viewBox="0 0 24 24"
        >
          <path
            fill="currentColor"
            d="M5 8h14v2H5zm0 12h14v2H5zM3 10h2v10H3zm16 0h2v10h-2zM7 4h2v4H7zm2-2h6v2H9zm6 2h2v4h-2z"
          />
        </svg>
        <input
          id="reset-new-password"
          v-model="newPassword"
          type="password"
          class="grow"
          placeholder="Nuova password"
          minlength="8"
          required
        />
      </label>

      <label class="input input-primary flex w-full items-center gap-2">
        <svg
          class="h-4 w-4 opacity-50"
          xmlns="http://www.w3.org/2000/svg"
          viewBox="0 0 24 24"
        >
          <path
            fill="currentColor"
            d="M5 8h14v2H5zm0 12h14v2H5zM3 10h2v10H3zm16 0h2v10h-2zM7 4h2v4H7zm2-2h6v2H9zm6 2h2v4h-2z"
          />
        </svg>
        <input
          id="reset-confirm-password"
          v-model="confirmPassword"
          type="password"
          class="grow"
          placeholder="Conferma password"
          minlength="8"
          required
        />
      </label>

      <div class="flex justify-center">
        <button
          id="reset-submit"
          type="submit"
          class="btn btn-primary disabled:text-primary-content/50 uppercase"
          :disabled="submitting"
        >
          Reimposta Password
        </button>
      </div>
    </form>
  </div>
</template>

<script setup>
import { ref } from "vue";

import { resetPassword } from "@src/lib/authActions";

const params = new URLSearchParams(window.location.search);
const token = params.get("token");
const error = params.get("error");

const hasValidLink = Boolean(token) && !error;
const alert = ref(
  hasValidLink
    ? null
    : {
        status: "error",
        message: "Il link di reset non è valido o è scaduto.",
      },
);
const formVisible = ref(hasValidLink);
const newPassword = ref("");
const confirmPassword = ref("");
const submitting = ref(false);

if (!hasValidLink) {
  console.warn("Invalid password reset link", {
    error,
    hasToken: Boolean(token),
  });
}

function showAlert(message, status) {
  alert.value = { status, message };
}

async function handleSubmit() {
  if (!submitting.value) {
    if (newPassword.value !== confirmPassword.value) {
      showAlert("Le password non corrispondono.", "error");
    } else {
      submitting.value = true;
      const { error: resetError } = await resetPassword(
        newPassword.value,
        token ?? "",
      );

      if (resetError) {
        showAlert("Errore durante il reset della password.", "error");
        submitting.value = false;
      } else {
        formVisible.value = false;
        showAlert(
          "Password reimpostata con successo! Ora puoi effettuare il login.",
          "success",
        );
      }
    }
  }
}
</script>
