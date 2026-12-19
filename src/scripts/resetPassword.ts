import { authClient } from "@src/lib/authClient";

export function initResetPassword() {
  const token = new URLSearchParams(window.location.search).get("token");
  const error = new URLSearchParams(window.location.search).get("error");

  const form = document.getElementById("reset-form") as HTMLFormElement;
  const alertBox = document.getElementById("reset-alert") as HTMLElement;
  const alertMessage = document.getElementById(
    "reset-alert-message",
  ) as HTMLElement;
  const controller = new AbortController();
  const { signal } = controller;

  const alertStyles = {
    error: "alert-error",
    success: "alert-success",
  } as const;

  function showAlert(message: string, style: "error" | "success") {
    alertBox.classList.remove("alert-error", "alert-success");
    alertBox.classList.add(alertStyles[style]);
    alertBox.hidden = false;
    alertMessage.textContent = message;
  }

  if (error || !token) {
    console.warn("Invalid password reset link", {
      error,
      hasToken: Boolean(token),
    });
    showAlert("Il link di reset non è valido o è scaduto.", "error");
  } else {
    form.hidden = false;

    form.addEventListener(
      "submit",
      async (e) => {
        e.preventDefault();

        const newPassword = (
          document.getElementById("reset-new-password") as HTMLInputElement
        ).value;
        const confirmPassword = (
          document.getElementById("reset-confirm-password") as HTMLInputElement
        ).value;

        if (newPassword !== confirmPassword) {
          showAlert("Le password non corrispondono.", "error");
        } else {
          const submitBtn = document.getElementById(
            "reset-submit",
          ) as HTMLButtonElement;
          submitBtn.disabled = true;

          const { error: resetError } = await authClient.resetPassword({
            newPassword,
            token,
          });

          if (resetError) {
            console.error("Failed to reset password", resetError);
            showAlert("Errore durante il reset della password.", "error");
            submitBtn.disabled = false;
          } else {
            form.hidden = true;
            showAlert(
              "Password reimpostata con successo! Ora puoi effettuare il login.",
              "success",
            );
          }
        }
      },
      { signal },
    );
  }

  return {
    destroy() {
      controller.abort();
    },
  };
}
