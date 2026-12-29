// @vitest-environment node
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import LoginModal from "@src/components/LoginModal.astro";
import { loginModalOpen } from "@src/lib/loginModalStore";
import { clearNotification, notification } from "@src/lib/notificationStore";
import { initLoginModal } from "@src/scripts/loginModal";

import { click } from "../support/dom";
import { renderAstroComponentToBody } from "../support/renderAstro";

import { setCredentials, submitLoginForm } from "./fixtures/loginModal";
import { authActionsMock, setupAuthMocks } from "./mocks/auth";

vi.mock(
  "@src/lib/authActions",
  async () => (await import("./mocks/auth")).authActionsMock,
);

describe("login modal actions", () => {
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

  it("logs in with email and password", async () => {
    setCredentials();

    click(document.querySelector('[data-action="login-email"]') as HTMLElement);

    await vi.waitFor(() =>
      expect(authActionsMock.loginWithEmail).toHaveBeenCalledWith(
        "ada@example.com",
        "secret",
      ),
    );
  });

  it("submits login on the form submit event", async () => {
    setCredentials();

    submitLoginForm();

    await vi.waitFor(() => {
      expect(authActionsMock.loginWithEmail).toHaveBeenCalledTimes(1);
      expect(authActionsMock.loginWithEmail).toHaveBeenCalledWith(
        "ada@example.com",
        "secret",
      );
    });
  });

  it("logs in with Google from a nested element", async () => {
    click(
      document.querySelector(
        '[data-action="login-google"] span',
      ) as HTMLElement,
    );

    await vi.waitFor(() =>
      expect(authActionsMock.loginWithGoogle).toHaveBeenCalledTimes(1),
    );
  });

  it("requests a password reset with the current email", async () => {
    setCredentials("ada@example.com", "");

    click(
      document.querySelector('[data-action="password-reset"]') as HTMLElement,
    );

    await vi.waitFor(() =>
      expect(authActionsMock.requestPasswordReset).toHaveBeenCalledWith(
        "ada@example.com",
      ),
    );
    expect(notification.get()).toEqual({
      message: "Email di recupero password inviata. Controlla la tua casella.",
      title: null,
      style: "success",
    });
  });
});
