import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import ResetPasswordPage from "@src/pages/reset-password.astro";
import { initResetPassword } from "@src/scripts/resetPassword";

import { cleanupAfterEach, renderAstroComponentToBody } from "./helpers";

cleanupAfterEach();

const resetPasswordMock = vi.hoisted(() => vi.fn());

vi.mock("@src/lib/authClient", () => ({
  authClient: { resetPassword: resetPasswordMock },
}));

const getAlert = () => document.getElementById("reset-alert") as HTMLElement;
const getForm = () => document.getElementById("reset-form") as HTMLFormElement;
const getSubmit = () =>
  document.getElementById("reset-submit") as HTMLButtonElement;

const fillPasswords = (password: string, confirmation = password) => {
  (document.getElementById("reset-new-password") as HTMLInputElement).value =
    password;
  (
    document.getElementById("reset-confirm-password") as HTMLInputElement
  ).value = confirmation;
};

const submitForm = () => {
  getForm().dispatchEvent(
    new Event("submit", { bubbles: true, cancelable: true }),
  );
};

describe("password reset page", () => {
  let resetPasswordInstance: { destroy(): void } | undefined;

  beforeEach(async () => {
    await renderAstroComponentToBody(ResetPasswordPage);
    vi.spyOn(console, "warn").mockImplementation(() => {});
    vi.spyOn(console, "error").mockImplementation(() => {});
  });

  afterEach(() => {
    resetPasswordInstance?.destroy();
    resetPasswordInstance = undefined;
  });

  it("shows an invalid-link alert when the token is missing", () => {
    window.history.replaceState({}, "", "/reset-password");

    resetPasswordInstance = initResetPassword();

    expect(getAlert().hidden).toBe(false);
    expect(getAlert().classList.contains("alert-error")).toBe(true);
    expect(document.getElementById("reset-alert-message")?.textContent).toBe(
      "Il link di reset non è valido o è scaduto.",
    );
    expect(getForm().hidden).toBe(true);
    expect(console.warn).toHaveBeenCalled();
  });

  it("shows an invalid-link alert when an error is present", () => {
    window.history.replaceState(
      {},
      "",
      "/reset-password?token=abc&error=INVALID_TOKEN",
    );

    resetPasswordInstance = initResetPassword();

    expect(getAlert().hidden).toBe(false);
    expect(getAlert().classList.contains("alert-error")).toBe(true);
    expect(getForm().hidden).toBe(true);
  });

  it("shows the form for a valid token and rejects mismatched passwords", () => {
    window.history.replaceState({}, "", "/reset-password?token=valid-token");

    resetPasswordInstance = initResetPassword();
    expect(getForm().hidden).toBe(false);

    fillPasswords("new-password", "different-password");
    submitForm();

    expect(resetPasswordMock).not.toHaveBeenCalled();
    expect(getAlert().hidden).toBe(false);
    expect(getAlert().classList.contains("alert-error")).toBe(true);
    expect(document.getElementById("reset-alert-message")?.textContent).toBe(
      "Le password non corrispondono.",
    );
  });

  it("submits the new password and shows a success message", async () => {
    window.history.replaceState({}, "", "/reset-password?token=valid-token");
    resetPasswordMock.mockResolvedValue({ error: null });
    resetPasswordInstance = initResetPassword();

    fillPasswords("new-password");
    submitForm();

    await vi.waitFor(() => expect(getForm().hidden).toBe(true));
    expect(resetPasswordMock).toHaveBeenCalledTimes(1);
    expect(resetPasswordMock).toHaveBeenCalledWith({
      newPassword: "new-password",
      token: "valid-token",
    });
    expect(getAlert().hidden).toBe(false);
    expect(getAlert().classList.contains("alert-success")).toBe(true);
    expect(document.getElementById("reset-alert-message")?.textContent).toBe(
      "Password reimpostata con successo! Ora puoi effettuare il login.",
    );
  });

  it("shows an error and re-enables the button when the API fails", async () => {
    window.history.replaceState({}, "", "/reset-password?token=valid-token");
    resetPasswordMock.mockResolvedValue({
      error: { message: "Token expired" },
    });
    resetPasswordInstance = initResetPassword();

    fillPasswords("new-password");
    submitForm();

    await vi.waitFor(() =>
      expect(document.getElementById("reset-alert-message")?.textContent).toBe(
        "Errore durante il reset della password.",
      ),
    );
    expect(getForm().hidden).toBe(false);
    expect(getAlert().classList.contains("alert-error")).toBe(true);
    expect(getSubmit().disabled).toBe(false);
    expect(console.error).toHaveBeenCalled();
  });
});
