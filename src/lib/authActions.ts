import { authClient } from "@src/lib/authClient";
import { refreshSession } from "@src/lib/authStore";

export interface AuthActionResult {
  error: string | null;
}

export async function loginWithEmail(
  email: string,
  password: string,
): Promise<AuthActionResult> {
  let result: AuthActionResult = { error: null };

  try {
    const { error } = await authClient.signIn.email({ email, password });
    if (error) {
      console.error("Login failed", error);
      result = { error: "Errore durante il login" };
    } else {
      await refreshSession();
    }
  } catch (error) {
    console.error("Login failed", error);
    result = { error: "Errore durante il login" };
  }

  return result;
}

export async function loginWithGoogle(): Promise<AuthActionResult> {
  let result: AuthActionResult = { error: null };

  try {
    const path = window.location.pathname.replace(/^\/+/, "/");
    const callbackURL = `${path}${window.location.search}`;
    const { error } = await authClient.signIn.social({
      provider: "google",
      callbackURL,
    });
    if (error) {
      console.error("Login failed", error);
      result = { error: "Errore durante il login" };
    } else {
      await refreshSession();
    }
  } catch (error) {
    console.error("Login failed", error);
    result = { error: "Errore durante il login" };
  }

  return result;
}

export async function requestPasswordReset(
  email: string,
): Promise<AuthActionResult> {
  const trimmedEmail = email.trim();
  let result: AuthActionResult = { error: null };

  if (!trimmedEmail) {
    result = { error: "Inserisci la tua email prima di procedere." };
  } else {
    try {
      const { error } = await authClient.requestPasswordReset({
        email: trimmedEmail,
        redirectTo: "/reset-password",
      });
      if (error) {
        console.error("Password reset request failed", error);
        result = { error: "Errore durante il recupero della password" };
      }
    } catch (error) {
      console.error("Password reset request failed", error);
      result = { error: "Errore durante il recupero della password" };
    }
  }

  return result;
}

export async function resetPassword(
  newPassword: string,
  token: string,
): Promise<AuthActionResult> {
  let result: AuthActionResult = { error: null };

  try {
    const { error } = await authClient.resetPassword({ newPassword, token });
    if (error) {
      console.error("Failed to reset password", error);
      result = { error: "Errore durante il reset della password." };
    }
  } catch (error) {
    console.error("Failed to reset password", error);
    result = { error: "Errore durante il reset della password." };
  }

  return result;
}

export async function logout(): Promise<void> {
  try {
    await authClient.signOut();
  } catch (error) {
    console.error("Logout failed", error);
  }
  window.location.reload();
}
