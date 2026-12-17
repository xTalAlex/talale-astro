const modal = document.getElementById("login_modal") as HTMLDialogElement;
const alertBox = document.getElementById("login-modal-alert") as HTMLElement;
const alertMessage = document.getElementById(
  "login-modal-alert-message",
) as HTMLElement;

function showAlert(message: string) {
  alertMessage.textContent = message;
  alertBox.hidden = false;
  alertBox.classList.add("animate__animated", "animate__fadeIn");
  alertBox.addEventListener(
    "animationend",
    () => {
      alertBox.classList.remove("animate__animated", "animate__fadeIn");
    },
    { once: true },
  );
}

document.addEventListener("loginError", (e: Event) => {
  showAlert((e as CustomEvent).detail.message);
});

document.addEventListener("passwordResetError", (e: Event) => {
  showAlert((e as CustomEvent).detail.message);
});

modal?.addEventListener("close", () => {
  alertBox.hidden = true;
});

modal?.addEventListener("click", (e) => {
  const target = (e.target as HTMLElement).closest(
    "[data-action]",
  ) as HTMLElement | null;

  if (target) {
    const email = (document.getElementById("login-email") as HTMLInputElement)
      ?.value;

    if (target.dataset.action === "login-email") {
      const password = (
        document.getElementById("login-password") as HTMLInputElement
      )?.value;
      document.dispatchEvent(
        new CustomEvent("attemptLogin", {
          detail: { method: "email", email, password },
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
});

export {};
