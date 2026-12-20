import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import LoginModal from "@src/components/LoginModal.astro";
import { loginModalOpen, openLoginModal } from "@src/lib/loginModalStore";
import { clearNotification, notification } from "@src/lib/notificationStore";
import { initLoginModal } from "@src/scripts/loginModal";

import { cleanupAfterEach, renderAstroComponentToBody } from "./helpers";

cleanupAfterEach();

const authMocks = vi.hoisted(() => ({
  loginWithEmail: vi.fn(),
  loginWithGoogle: vi.fn(),
  requestPasswordReset: vi.fn(),
}));

vi.mock("@src/lib/authActions", () => authMocks);

const getModal = () =>
  document.getElementById("login_modal") as HTMLDialogElement;
const getAlert = () =>
  document.getElementById("login-modal-alert") as HTMLElement;
const getAlertMessage = () =>
  document.getElementById("login-modal-alert-message") as HTMLElement;
const getForm = () => document.getElementById("login-form") as HTMLFormElement;

const click = (element: Element) => {
  element.dispatchEvent(
    new MouseEvent("click", { bubbles: true, cancelable: true }),
  );
};

const setInput = (id: string, value: string) => {
  const input = document.getElementById(id) as HTMLInputElement;
  input.value = value;
};

const setCredentials = (email = "ada@example.com", password = "secret") => {
  setInput("login-email", email);
  setInput("login-password", password);
};

const submitLoginForm = () => {
  getForm().dispatchEvent(
    new Event("submit", { bubbles: true, cancelable: true }),
  );
};

describe("login modal", () => {
  let loginModalInstance: { destroy(): void };

  beforeEach(async () => {
    authMocks.loginWithEmail.mockReset().mockResolvedValue({ error: null });
    authMocks.loginWithGoogle.mockReset().mockResolvedValue({ error: null });
    authMocks.requestPasswordReset
      .mockReset()
      .mockResolvedValue({ error: null });
    loginModalOpen.set(false);
    clearNotification();

    await renderAstroComponentToBody(LoginModal);
    loginModalInstance = initLoginModal();
  });

  afterEach(() => {
    loginModalInstance.destroy();
    loginModalOpen.set(false);
    clearNotification();
  });

  it("shows errors returned by login and password-reset actions", async () => {
    authMocks.loginWithEmail.mockResolvedValue({
      error: "Invalid credentials",
    });
    setCredentials();

    click(document.querySelector('[data-action="login-email"]') as HTMLElement);

    await vi.waitFor(() =>
      expect(getAlertMessage().textContent).toBe("Invalid credentials"),
    );
    expect(getAlert().hidden).toBe(false);
    expect(getAlert().classList.contains("animate__fadeIn")).toBe(true);

    authMocks.requestPasswordReset.mockResolvedValue({
      error: "Email not found",
    });

    click(
      document.querySelector('[data-action="password-reset"]') as HTMLElement,
    );

    await vi.waitFor(() =>
      expect(getAlertMessage().textContent).toBe("Email not found"),
    );
  });

  it("hides the alert when the modal closes", async () => {
    authMocks.loginWithEmail.mockResolvedValue({ error: "Error" });
    setCredentials();

    click(document.querySelector('[data-action="login-email"]') as HTMLElement);
    await vi.waitFor(() => expect(getAlert().hidden).toBe(false));

    getModal().dispatchEvent(new Event("close"));

    expect(getAlert().hidden).toBe(true);
  });

  it("logs in with email and password", async () => {
    setCredentials();

    click(document.querySelector('[data-action="login-email"]') as HTMLElement);

    await vi.waitFor(() =>
      expect(authMocks.loginWithEmail).toHaveBeenCalledWith(
        "ada@example.com",
        "secret",
      ),
    );
  });

  it("submits login on the form submit event", async () => {
    setCredentials();

    submitLoginForm();

    await vi.waitFor(() => {
      expect(authMocks.loginWithEmail).toHaveBeenCalledTimes(1);
      expect(authMocks.loginWithEmail).toHaveBeenCalledWith(
        "ada@example.com",
        "secret",
      );
    });
  });

  it("focuses the email input and uses a submit button", () => {
    const email = document.getElementById("login-email") as HTMLInputElement;
    const submit = document.getElementById("login-submit") as HTMLButtonElement;

    expect(email.hasAttribute("autofocus")).toBe(true);
    expect(submit.type).toBe("submit");
  });

  it("logs in with Google from a nested element", async () => {
    click(
      document.querySelector(
        '[data-action="login-google"] span',
      ) as HTMLElement,
    );

    await vi.waitFor(() =>
      expect(authMocks.loginWithGoogle).toHaveBeenCalledTimes(1),
    );
  });

  it("requests a password reset with the current email", async () => {
    setCredentials("ada@example.com", "");

    click(
      document.querySelector('[data-action="password-reset"]') as HTMLElement,
    );

    await vi.waitFor(() =>
      expect(authMocks.requestPasswordReset).toHaveBeenCalledWith(
        "ada@example.com",
      ),
    );
    expect(notification.get()).toEqual({
      message: "Email di recupero password inviata. Controlla la tua casella.",
      title: null,
      style: "success",
    });
  });

  it("ignores clicks outside an action", () => {
    click(getModal());

    expect(authMocks.loginWithEmail).not.toHaveBeenCalled();
    expect(authMocks.loginWithGoogle).not.toHaveBeenCalled();
    expect(authMocks.requestPasswordReset).not.toHaveBeenCalled();
  });

  it("opens and closes the dialog through the shared store", () => {
    openLoginModal();

    expect(getModal().open).toBe(true);
    expect(document.activeElement).toBe(document.getElementById("login-email"));

    loginModalOpen.set(false);

    expect(getModal().open).toBe(false);
  });
});
