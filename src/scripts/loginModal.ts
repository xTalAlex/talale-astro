import {
  loginWithEmail,
  loginWithGoogle,
  requestPasswordReset,
} from "@src/lib/authActions";
import { closeLoginModal, loginModalOpen } from "@src/lib/loginModalStore";
import { notify } from "@src/lib/notificationStore";

export function initLoginModal() {
  const modal = document.getElementById(
    "login_modal",
  ) as HTMLDialogElement | null;
  const alertBox = document.getElementById(
    "login-modal-alert",
  ) as HTMLElement | null;
  const alertMessage = document.getElementById(
    "login-modal-alert-message",
  ) as HTMLElement | null;
  const loginForm = document.getElementById(
    "login-form",
  ) as HTMLFormElement | null;
  const loginButton = document.getElementById(
    "login-submit",
  ) as HTMLElement | null;
  const emailInput = document.getElementById(
    "login-email",
  ) as HTMLInputElement | null;
  const passwordInput = document.getElementById(
    "login-password",
  ) as HTMLInputElement | null;
  const controller = new AbortController();
  const { signal } = controller;

  function showAlert(message: string) {
    if (alertBox && alertMessage) {
      alertMessage.textContent = message;
      alertBox.hidden = false;
    }
  }

  async function handleEmailLogin() {
    const { error } = await loginWithEmail(
      emailInput?.value ?? "",
      passwordInput?.value ?? "",
    );

    if (!signal.aborted) {
      if (error) {
        showAlert(error);
      } else {
        closeLoginModal();
      }
    }
  }

  async function handleGoogleLogin() {
    const { error } = await loginWithGoogle();

    if (!signal.aborted) {
      if (error) {
        showAlert(error);
      } else {
        closeLoginModal();
      }
    }
  }

  async function handlePasswordReset() {
    const { error } = await requestPasswordReset(emailInput?.value ?? "");

    if (!signal.aborted) {
      if (error) {
        showAlert(error);
      } else {
        closeLoginModal();
        notify(
          "Email di recupero password inviata. Controlla la tua casella.",
          null,
          "success",
        );
      }
    }
  }

  loginForm?.addEventListener(
    "submit",
    (event) => {
      event.preventDefault();
      loginButton?.click();
    },
    { signal },
  );

  controller.signal.addEventListener(
    "abort",
    loginModalOpen.subscribe((open) => {
      if (modal) {
        if (open && !modal.open) {
          modal.showModal();
          emailInput?.focus();
        } else if (!open && modal.open) {
          modal.close();
        }
      }
    }),
  );

  modal?.addEventListener(
    "close",
    () => {
      if (alertBox) alertBox.hidden = true;
      closeLoginModal();
    },
    { signal },
  );

  modal?.addEventListener(
    "click",
    (event) => {
      const target = (event.target as HTMLElement).closest(
        "[data-action]",
      ) as HTMLElement | null;
      const action = target?.dataset.action;

      if (action === "login-email") {
        event.preventDefault();
        void handleEmailLogin();
      } else if (action === "login-google") {
        void handleGoogleLogin();
      } else if (action === "password-reset") {
        void handlePasswordReset();
      }
    },
    { signal },
  );

  return {
    destroy() {
      controller.abort();
    },
  };
}
