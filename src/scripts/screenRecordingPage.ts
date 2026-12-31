import { isAuthLoading, isLogged } from "@src/lib/authStore";
import { openLoginModal } from "@src/lib/loginModalStore";
import { notify } from "@src/lib/notificationStore";

export function initScreenRecordingPage() {
  const copyButton = document.getElementById("copy-button");
  const loginButton = document.getElementById("login-button");
  const recordingsLink = document.getElementById("recordings-link");
  const controller = new AbortController();
  const { signal } = controller;

  const syncVisibility = () => {
    const logged = isLogged.get();

    if (loginButton) loginButton.hidden = logged;
    if (recordingsLink) recordingsLink.hidden = !logged;
  };

  const unsubscribeLogged = isLogged.subscribe(() => {
    if (!isAuthLoading.get()) {
      syncVisibility();
    }
  });

  const unsubscribeLoading = isAuthLoading.subscribe((loading) => {
    if (!loading) {
      syncVisibility();
    }
  });

  loginButton?.addEventListener("click", () => openLoginModal(), { signal });

  copyButton?.addEventListener(
    "click",
    async () => {
      try {
        await navigator.clipboard.writeText(window.location.href);
        notify("Link copiato negli appunti", null, "success");
      } catch {
        notify("Impossibile copiare il link", null, "error");
      }
    },
    { signal },
  );

  return {
    destroy() {
      controller.abort();
      unsubscribeLogged();
      unsubscribeLoading();
    },
  };
}
