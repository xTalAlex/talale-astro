import { authClient } from "@src/lib/authClient";
import {
  isLogged,
  isAuthLoading,
  setAuthenticatedUser,
  clearAuthenticatedUser,
} from "@src/lib/authStore";

export function initAuthManager() {
  const controller = new AbortController();
  const { signal } = controller;

  async function loadIdentity() {
    const { data: session } = await authClient.getSession().catch((error) => {
      console.error("Failed to load session", error);
      return { data: null, error: error };
    });

    if (!signal.aborted) {
      if (session?.user) {
        setAuthenticatedUser(session.user);
        document.dispatchEvent(new CustomEvent("loggedIn"));
      } else {
        clearAuthenticatedUser();
        document.dispatchEvent(new CustomEvent("loggedOut"));
      }
    }
  }

  document.addEventListener(
    "requestLogin",
    () => {
      if (!isLogged.get()) {
        const modal = document.getElementById(
          "login_modal",
        ) as HTMLDialogElement;
        modal?.showModal();
        (document.getElementById("login-email") as HTMLInputElement)?.focus();
      }
    },
    { signal },
  );

  document.addEventListener(
    "attemptLogin",
    async (e: Event) => {
      const { detail } = e as CustomEvent;
      if (!isLogged.get()) {
        const { method, email, password } = detail;

        const { error } =
          method === "google"
            ? await authClient.signIn.social({
                provider: "google",
                callbackURL: "/",
              })
            : await authClient.signIn.email({ email, password });

        if (!signal.aborted) {
          if (error) {
            console.error("Login failed", error);
            document.dispatchEvent(
              new CustomEvent("loginError", {
                detail: {
                  message: "Errore durante il login",
                },
              }),
            );
          } else {
            (
              document.getElementById("login_modal") as HTMLDialogElement
            )?.close();
            loadIdentity();
          }
        }
      }
    },
    { signal },
  );

  document.addEventListener(
    "requestPasswordReset",
    async (e: Event) => {
      const { email } = (e as CustomEvent).detail;

      if (!email) {
        document.dispatchEvent(
          new CustomEvent("passwordResetError", {
            detail: { message: "Inserisci la tua email prima di procedere." },
          }),
        );
      } else {
        const { error } = await authClient.requestPasswordReset({
          email,
          redirectTo: "/reset-password",
        });

        if (!signal.aborted) {
          if (error) {
            console.error("Password reset request failed", error);
            document.dispatchEvent(
              new CustomEvent("passwordResetError", {
                detail: {
                  message: "Errore durante il recupero della password",
                },
              }),
            );
          } else {
            (
              document.getElementById("login_modal") as HTMLDialogElement
            )?.close();
            document.dispatchEvent(
              new CustomEvent("notify", {
                detail: {
                  message:
                    "Email di recupero password inviata. Controlla la tua casella.",
                  style: "success",
                },
              }),
            );
          }
        }
      }
    },
    { signal },
  );

  document.addEventListener(
    "requestLogout",
    async () => {
      await authClient.signOut();
      if (!signal.aborted) window.location.reload();
    },
    { signal },
  );

  isAuthLoading.set(true);
  loadIdentity().finally(() => {
    if (!signal.aborted) {
      isAuthLoading.set(false);
    }
  });

  return {
    destroy() {
      controller.abort();
    },
  };
}
