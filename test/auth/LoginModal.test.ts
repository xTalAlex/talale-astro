// @vitest-environment node
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import LoginModal from "@src/components/LoginModal.astro";
import { loginModalOpen, openLoginModal } from "@src/lib/loginModalStore";
import { clearNotification } from "@src/lib/notificationStore";
import { initLoginModal } from "@src/scripts/loginModal";

import { click } from "../support/dom";
import { renderAstroComponentToBody } from "../support/renderAstro";

import {
  getLoginAlert,
  getAlertMessage,
  getLoginModal,
  setCredentials,
} from "./fixtures/loginModal";
import { authActionsMock, setupAuthMocks } from "./mocks/auth";

vi.mock(
  "@src/lib/authActions",
  async () => (await import("./mocks/auth")).authActionsMock,
);

describe("login modal", () => {
  let loginModalInstance: { destroy(): void };

  beforeEach(async () => {
    setupAuthMocks();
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
    authActionsMock.loginWithEmail.mockResolvedValue({
      error: "Invalid credentials",
    });
    setCredentials();

    click(document.querySelector('[data-action="login-email"]') as HTMLElement);

    await vi.waitFor(() =>
      expect(getAlertMessage().textContent).toBe("Invalid credentials"),
    );
    expect(getLoginAlert().hidden).toBe(false);
    expect(getLoginAlert().classList.contains("animate-fade-in")).toBe(true);

    authActionsMock.requestPasswordReset.mockResolvedValue({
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
    authActionsMock.loginWithEmail.mockResolvedValue({ error: "Error" });
    setCredentials();

    click(document.querySelector('[data-action="login-email"]') as HTMLElement);
    await vi.waitFor(() => expect(getLoginAlert().hidden).toBe(false));

    getLoginModal().dispatchEvent(new Event("close"));

    expect(getLoginAlert().hidden).toBe(true);
  });

  it("focuses the email input and uses a submit button", () => {
    const email = document.getElementById("login-email") as HTMLInputElement;
    const submit = document.getElementById("login-submit") as HTMLButtonElement;

    expect(email.hasAttribute("autofocus")).toBe(true);
    expect(submit.type).toBe("submit");
  });

  it("ignores clicks outside an action", () => {
    click(getLoginModal());

    expect(authActionsMock.loginWithEmail).not.toHaveBeenCalled();
    expect(authActionsMock.loginWithGoogle).not.toHaveBeenCalled();
    expect(authActionsMock.requestPasswordReset).not.toHaveBeenCalled();
  });

  it("opens and closes the dialog through the shared store", () => {
    openLoginModal();

    expect(getLoginModal().open).toBe(true);
    expect(document.activeElement).toBe(document.getElementById("login-email"));

    loginModalOpen.set(false);

    expect(getLoginModal().open).toBe(false);
  });
});
