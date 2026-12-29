import { beforeEach, describe, expect, it, vi } from "vitest";

import {
  loginWithEmail,
  loginWithGoogle,
  requestPasswordReset,
  resetPassword,
} from "@src/lib/authActions";

import {
  authClientMock,
  refreshSessionMock,
  setupAuthMocks,
} from "./mocks/auth";

vi.mock("@src/lib/authClient", async () => ({
  authClient: (await import("./mocks/auth")).authClientMock,
}));

vi.mock("@src/lib/authStore", async () => ({
  refreshSession: (await import("./mocks/auth")).refreshSessionMock,
}));

beforeEach(setupAuthMocks);

describe("auth actions", () => {
  it("logs in with email and refreshes the session", async () => {
    await expect(loginWithEmail("ada@example.com", "secret")).resolves.toEqual({
      error: null,
    });
    expect(authClientMock.signIn.email).toHaveBeenCalledWith({
      email: "ada@example.com",
      password: "secret",
    });
    expect(refreshSessionMock).toHaveBeenCalledTimes(1);
  });

  it("returns a generic error when email login fails", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    authClientMock.signIn.email.mockResolvedValue({
      error: { message: "Invalid credentials" },
    });

    await expect(loginWithEmail("ada@example.com", "wrong")).resolves.toEqual({
      error: "Errore durante il login",
    });
    expect(refreshSessionMock).not.toHaveBeenCalled();
  });

  it("handles rejected email login requests", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    authClientMock.signIn.email.mockRejectedValue(new Error("network down"));

    await expect(loginWithEmail("ada@example.com", "secret")).resolves.toEqual({
      error: "Errore durante il login",
    });
  });

  it("logs in with Google and refreshes the session", async () => {
    await expect(loginWithGoogle()).resolves.toEqual({ error: null });
    expect(authClientMock.signIn.social).toHaveBeenCalledWith({
      provider: "google",
      callbackURL: "/",
    });
    expect(refreshSessionMock).toHaveBeenCalledTimes(1);
  });

  it("returns a generic error when Google login fails", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    authClientMock.signIn.social.mockResolvedValue({
      error: { message: "OAuth failed" },
    });

    await expect(loginWithGoogle()).resolves.toEqual({
      error: "Errore durante il login",
    });
    expect(refreshSessionMock).not.toHaveBeenCalled();
  });

  it("requires an email before requesting a password reset", async () => {
    await expect(requestPasswordReset("  ")).resolves.toEqual({
      error: "Inserisci la tua email prima di procedere.",
    });
    expect(authClientMock.requestPasswordReset).not.toHaveBeenCalled();
  });

  it("requests a password reset for the given email", async () => {
    await expect(requestPasswordReset("ada@example.com")).resolves.toEqual({
      error: null,
    });
    expect(authClientMock.requestPasswordReset).toHaveBeenCalledWith({
      email: "ada@example.com",
      redirectTo: "/reset-password",
    });
  });

  it("returns a generic error when the password reset request fails", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    authClientMock.requestPasswordReset.mockResolvedValue({
      error: { message: "User not found" },
    });

    await expect(requestPasswordReset("ada@example.com")).resolves.toEqual({
      error: "Errore durante il recupero della password",
    });
  });

  it("resets the password with the provided token", async () => {
    await expect(resetPassword("new-password", "valid-token")).resolves.toEqual(
      { error: null },
    );
    expect(authClientMock.resetPassword).toHaveBeenCalledWith({
      newPassword: "new-password",
      token: "valid-token",
    });
  });

  it("returns a generic error when the password reset fails", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    authClientMock.resetPassword.mockResolvedValue({
      error: { message: "Token expired" },
    });

    await expect(
      resetPassword("new-password", "expired-token"),
    ).resolves.toEqual({
      error: "Errore durante il reset della password.",
    });
  });
});
