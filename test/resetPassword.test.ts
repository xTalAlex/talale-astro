import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import ResetPasswordPage from "@src/pages/reset-password.astro";

import {
  createTestContainer,
  mountComponent,
} from "./helpers/renderAstroComponent";

const container = await createTestContainer();

const getAlert = () => document.getElementById("reset-alert") as HTMLElement;
const getForm = () => document.getElementById("reset-form") as HTMLFormElement;
const getSubmit = () =>
  document.getElementById("reset-submit") as HTMLButtonElement;

const jsonResponse = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { "content-type": "application/json" },
  });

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
  let fetchMock: ReturnType<typeof vi.fn>;

  beforeEach(async () => {
    vi.resetModules();
    vi.clearAllMocks();
    await mountComponent(container, ResetPasswordPage);
    vi.spyOn(console, "warn").mockImplementation(() => {});
    vi.spyOn(console, "error").mockImplementation(() => {});
    fetchMock = vi.fn();
    vi.stubGlobal("fetch", fetchMock);
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
    window.history.replaceState({}, "", "/");
  });

  it("shows an invalid-link alert when the token is missing", async () => {
    window.history.replaceState({}, "", "/reset-password");

    await import("@src/scripts/resetPassword");

    expect(getAlert().hidden).toBe(false);
    expect(getAlert().classList.contains("alert-error")).toBe(true);
    expect(document.getElementById("reset-alert-message")?.textContent).toBe(
      "Il link di reset non è valido o è scaduto.",
    );
    expect(getForm().hidden).toBe(true);
    expect(console.warn).toHaveBeenCalled();
  });

  it("shows an invalid-link alert when an error is present", async () => {
    window.history.replaceState(
      {},
      "",
      "/reset-password?token=abc&error=INVALID_TOKEN",
    );

    await import("@src/scripts/resetPassword");

    expect(getAlert().hidden).toBe(false);
    expect(getAlert().classList.contains("alert-error")).toBe(true);
    expect(getForm().hidden).toBe(true);
  });

  it("shows the form for a valid token and rejects mismatched passwords", async () => {
    window.history.replaceState({}, "", "/reset-password?token=valid-token");

    await import("@src/scripts/resetPassword");
    expect(getForm().hidden).toBe(false);

    fillPasswords("new-password", "different-password");
    submitForm();

    expect(fetchMock).not.toHaveBeenCalled();
    expect(getAlert().hidden).toBe(false);
    expect(getAlert().classList.contains("alert-error")).toBe(true);
    expect(document.getElementById("reset-alert-message")?.textContent).toBe(
      "Le password non corrispondono.",
    );
  });

  it("submits the new password and shows a success message", async () => {
    window.history.replaceState({}, "", "/reset-password?token=valid-token");
    fetchMock.mockResolvedValue(jsonResponse({ status: true }));
    await import("@src/scripts/resetPassword");

    fillPasswords("new-password");
    submitForm();

    await vi.waitFor(() => expect(getForm().hidden).toBe(true));
    expect(fetchMock).toHaveBeenCalledTimes(1);
    const [url, options] = fetchMock.mock.calls[0];
    expect(String(url)).toContain("/api/auth/reset-password");
    expect(options.method).toBe("POST");
    expect(JSON.parse(options.body)).toEqual({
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
    fetchMock.mockResolvedValue(
      jsonResponse({ message: "Token expired" }, 400),
    );
    await import("@src/scripts/resetPassword");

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
