// @vitest-environment happy-dom
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { nextTick } from "vue";

import ResetPasswordForm from "@src/components/vue/ResetPasswordForm.vue";

import { setInputValue, submitForm } from "../../support/dom";
import { mountVueComponent } from "../../support/renderVue";
import { authClientMock, setupAuthMocks } from "../mocks/auth";

vi.mock("@src/lib/authClient", async () => ({
  authClient: (await import("../mocks/auth")).authClientMock,
}));

const getAlert = () =>
  document.getElementById("reset-alert") as HTMLElement | null;
const getForm = () =>
  document.getElementById("reset-form") as HTMLFormElement | null;
const getSubmit = () =>
  document.getElementById("reset-submit") as HTMLButtonElement | null;

const fillPasswords = async (password: string, confirmation = password) => {
  const first = document.getElementById(
    "reset-new-password",
  ) as HTMLInputElement;
  const second = document.getElementById(
    "reset-confirm-password",
  ) as HTMLInputElement;
  setInputValue(first, password);
  setInputValue(second, confirmation);
  await nextTick();
};

describe("password reset page", () => {
  let app: Awaited<ReturnType<typeof mountVueComponent>> | undefined;

  beforeEach(() => {
    setupAuthMocks();
    vi.spyOn(console, "warn").mockImplementation(() => {});
    vi.spyOn(console, "error").mockImplementation(() => {});
  });

  afterEach(() => {
    app?.unmount();
    app = undefined;
  });

  it("shows an invalid-link alert when the token is missing", async () => {
    window.history.replaceState({}, "", "/reset-password");

    app = await mountVueComponent(ResetPasswordForm);

    expect(getAlert()?.hidden).toBe(false);
    expect(getAlert()?.classList.contains("alert-error")).toBe(true);
    expect(document.getElementById("reset-alert-message")?.textContent).toBe(
      "Il link di reset non è valido o è scaduto.",
    );
    expect(getForm()).toBeNull();
    expect(console.warn).toHaveBeenCalled();
  });

  it("shows an invalid-link alert when an error is present", async () => {
    window.history.replaceState(
      {},
      "",
      "/reset-password?token=abc&error=INVALID_TOKEN",
    );

    app = await mountVueComponent(ResetPasswordForm);

    expect(getAlert()?.hidden).toBe(false);
    expect(getAlert()?.classList.contains("alert-error")).toBe(true);
    expect(getForm()).toBeNull();
  });

  it("shows the form for a valid token and rejects mismatched passwords", async () => {
    window.history.replaceState({}, "", "/reset-password?token=valid-token");

    app = await mountVueComponent(ResetPasswordForm);
    expect(getForm()?.hidden).toBe(false);

    await fillPasswords("new-password", "different-password");
    submitForm(getForm());
    await nextTick();

    expect(authClientMock.resetPassword).not.toHaveBeenCalled();
    expect(getAlert()?.hidden).toBe(false);
    expect(getAlert()?.classList.contains("alert-error")).toBe(true);
    expect(document.getElementById("reset-alert-message")?.textContent).toBe(
      "Le password non corrispondono.",
    );
  });

  it("submits the new password and shows a success message", async () => {
    window.history.replaceState({}, "", "/reset-password?token=valid-token");
    authClientMock.resetPassword.mockResolvedValue({ error: null });
    app = await mountVueComponent(ResetPasswordForm);

    await fillPasswords("new-password");
    submitForm(getForm());

    await vi.waitFor(() => expect(getForm()).toBeNull());
    expect(authClientMock.resetPassword).toHaveBeenCalledTimes(1);
    expect(authClientMock.resetPassword).toHaveBeenCalledWith({
      newPassword: "new-password",
      token: "valid-token",
    });
    expect(getAlert()?.hidden).toBe(false);
    expect(getAlert()?.classList.contains("alert-success")).toBe(true);
    expect(document.getElementById("reset-alert-message")?.textContent).toBe(
      "Password reimpostata con successo! Ora puoi effettuare il login.",
    );
  });

  it("shows an error and re-enables the button when the API fails", async () => {
    window.history.replaceState({}, "", "/reset-password?token=valid-token");
    authClientMock.resetPassword.mockResolvedValue({
      error: { message: "Token expired" },
    });
    app = await mountVueComponent(ResetPasswordForm);

    await fillPasswords("new-password");
    submitForm(getForm());

    await vi.waitFor(() =>
      expect(document.getElementById("reset-alert-message")?.textContent).toBe(
        "Errore durante il reset della password.",
      ),
    );
    expect(getForm()).not.toBeNull();
    expect(getAlert()?.classList.contains("alert-error")).toBe(true);
    expect(getSubmit()?.disabled).toBe(false);
    expect(console.error).toHaveBeenCalled();
  });
});
