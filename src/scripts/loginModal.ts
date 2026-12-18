export function initLoginModal() {
  const modal = document.getElementById("login_modal") as HTMLDialogElement;
  const alertBox = document.getElementById("login-modal-alert") as HTMLElement;
  const alertMessage = document.getElementById(
    "login-modal-alert-message",
  ) as HTMLElement;
  const controller = new AbortController();
  const { signal } = controller;
  const loginForm = document.getElementById("login-form") as HTMLFormElement;
  const loginButton = document.getElementById("login-submit") as HTMLElement;
  const emailInput = document.getElementById("login-email") as HTMLInputElement;
  const passwordInput = document.getElementById(
    "login-password",
  ) as HTMLInputElement;

  function showAlert(message: string) {
    alertMessage.textContent = message;
    alertBox.hidden = false;
    alertBox.classList.add("animate__animated", "animate__fadeIn");
    alertBox.addEventListener(
      "animationend",
      () => {
        alertBox.classList.remove("animate__animated", "animate__fadeIn");
      },
      { once: true, signal },
    );
  }

  loginForm?.addEventListener(
    "submit",
    (e) => {
      e.preventDefault();
      loginButton?.click();
    },
    { signal },
  );

  modal?.addEventListener(
    "toggle",
    (e) => {
      if ((e as Event & { newState?: string }).newState === "open") {
        emailInput?.focus();
      }
    },
    { signal },
  );

  document.addEventListener(
    "loginError",
    (e: Event) => {
      showAlert((e as CustomEvent).detail.message);
    },
    { signal },
  );

  document.addEventListener(
    "passwordResetError",
    (e: Event) => {
      showAlert((e as CustomEvent).detail.message);
    },
    { signal },
  );

  modal?.addEventListener(
    "close",
    () => {
      alertBox.hidden = true;
    },
    { signal },
  );

  modal?.addEventListener(
    "click",
    (e) => {
      const target = (e.target as HTMLElement).closest(
        "[data-action]",
      ) as HTMLElement | null;

      if (target) {
        const email = (
          document.getElementById("login-email") as HTMLInputElement
        )?.value;

        if (target.dataset.action === "login-email") {
          e.preventDefault();
          document.dispatchEvent(
            new CustomEvent("attemptLogin", {
              detail: {
                method: "email",
                email: emailInput?.value,
                password: passwordInput?.value,
              },
            }),
          );
        } else if (target.dataset.action === "login-google") {
          document.dispatchEvent(
            new CustomEvent("attemptLogin", { detail: { method: "google" } }),
          );
        } else if (target.dataset.action === "password-reset") {
          document.dispatchEvent(
            new CustomEvent("requestPasswordReset", { detail: { email } }),
          );
        }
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
