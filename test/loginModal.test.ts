import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import LoginModal from "@src/components/LoginModal.astro";
import { initLoginModal } from "@src/scripts/loginModal";

import {
  createTestContainer,
  mountComponent,
} from "./helpers/renderAstroComponent";

const container = await createTestContainer();

const getModal = () => document.getElementById("login_modal") as HTMLElement;
const getAlert = () =>
  document.getElementById("login-modal-alert") as HTMLElement;
const getAlertMessage = () =>
  document.getElementById("login-modal-alert-message") as HTMLElement;

const click = (element: Element) => {
  element.dispatchEvent(
    new MouseEvent("click", { bubbles: true, cancelable: true }),
  );
};

const documentListeners: Array<{
  type: string;
  listener: EventListener;
}> = [];

const listen = (type: string) => {
  const listener = vi.fn();
  document.addEventListener(type, listener, { once: true });
  documentListeners.push({ type, listener });
  return listener;
};

describe("login modal", () => {
  let loginModalInstance: { destroy(): void };

  beforeEach(async () => {
    vi.clearAllMocks();
    await mountComponent(container, LoginModal);
    loginModalInstance = initLoginModal();
  });

  afterEach(() => {
    for (const { type, listener } of documentListeners) {
      document.removeEventListener(type, listener);
    }
    documentListeners.length = 0;
    loginModalInstance.destroy();
    vi.restoreAllMocks();
  });

  it("shows messages from login and password-reset error events", () => {
    document.dispatchEvent(
      new CustomEvent("loginError", {
        detail: { message: "Invalid credentials" },
      }),
    );

    expect(getAlert().hidden).toBe(false);
    expect(getAlertMessage().textContent).toBe("Invalid credentials");
    expect(getAlert().classList.contains("animate__fadeIn")).toBe(true);

    getAlert().dispatchEvent(new Event("animationend"));
    expect(getAlert().classList.contains("animate__fadeIn")).toBe(false);

    document.dispatchEvent(
      new CustomEvent("passwordResetError", {
        detail: { message: "Email not found" },
      }),
    );
    expect(getAlertMessage().textContent).toBe("Email not found");
  });

  it("hides the alert when the modal closes", () => {
    document.dispatchEvent(
      new CustomEvent("loginError", { detail: { message: "Error" } }),
    );
    expect(getAlert().hidden).toBe(false);

    getModal().dispatchEvent(new Event("close"));

    expect(getAlert().hidden).toBe(true);
  });

  it("emits attemptLogin with email and password", () => {
    const attemptLogin = listen("attemptLogin");
    (document.getElementById("login-email") as HTMLInputElement).value =
      "ada@example.com";
    (document.getElementById("login-password") as HTMLInputElement).value =
      "secret";

    click(document.querySelector('[data-action="login-email"]') as HTMLElement);

    expect(attemptLogin).toHaveBeenCalledTimes(1);
    expect((attemptLogin.mock.calls[0][0] as CustomEvent).detail).toEqual({
      method: "email",
      email: "ada@example.com",
      password: "secret",
    });
  });

  it("submits login on the form submit event", () => {
    const attemptLogin = listen("attemptLogin");
    (document.getElementById("login-email") as HTMLInputElement).value =
      "ada@example.com";
    (document.getElementById("login-password") as HTMLInputElement).value =
      "secret";

    document.getElementById("login-form")!.dispatchEvent(
      new Event("submit", {
        bubbles: true,
        cancelable: true,
      }),
    );

    expect(attemptLogin).toHaveBeenCalledTimes(1);
    expect((attemptLogin.mock.calls[0][0] as CustomEvent).detail).toEqual({
      method: "email",
      email: "ada@example.com",
      password: "secret",
    });
  });

  it("focuses the email input and uses a submit button", () => {
    const email = document.getElementById("login-email") as HTMLInputElement;
    const submit = document.getElementById("login-submit") as HTMLButtonElement;

    expect(email.hasAttribute("autofocus")).toBe(true);
    expect(submit.type).toBe("submit");
  });

  it("emits attemptLogin for Google from a nested element", () => {
    const attemptLogin = listen("attemptLogin");

    click(
      document.querySelector(
        '[data-action="login-google"] span',
      ) as HTMLElement,
    );

    expect(attemptLogin).toHaveBeenCalledTimes(1);
    expect((attemptLogin.mock.calls[0][0] as CustomEvent).detail).toEqual({
      method: "google",
    });
  });

  it("emits requestPasswordReset with the current email", () => {
    const requestPasswordReset = listen("requestPasswordReset");
    (document.getElementById("login-email") as HTMLInputElement).value =
      "ada@example.com";

    click(
      document.querySelector('[data-action="password-reset"]') as HTMLElement,
    );

    expect(requestPasswordReset).toHaveBeenCalledTimes(1);
    expect(
      (requestPasswordReset.mock.calls[0][0] as CustomEvent).detail,
    ).toEqual({ email: "ada@example.com" });
  });

  it("ignores clicks outside an action", () => {
    const attemptLogin = listen("attemptLogin");

    click(getModal());

    expect(attemptLogin).not.toHaveBeenCalled();
  });
});
