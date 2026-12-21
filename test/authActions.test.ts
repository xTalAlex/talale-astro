import { beforeEach, describe, expect, it, vi } from "vitest";

import {
  loginWithEmail,
  loginWithGoogle,
  requestPasswordReset,
  resetPassword,
} from "@src/lib/authActions";

import { cleanupAfterEach } from "./helpers";

const authMocks = vi.hoisted(() => ({
  signIn: {
    email: vi.fn(),
    social: vi.fn(),
  },
  requestPasswordReset: vi.fn(),
  resetPassword: vi.fn(),
  signOut: vi.fn(),
}));

const refreshSessionMock = vi.hoisted(() => vi.fn());

vi.mock("@src/lib/authClient", () => ({ authClient: authMocks }));

vi.mock("@src/lib/authStore", () => ({
  refreshSession: refreshSessionMock,
}));

cleanupAfterEach();

describe("auth actions", () => {
  beforeEach(() => {
    authMocks.signIn.email.mockReset().mockResolvedValue({ error: null });
    authMocks.signIn.social.mockReset().mockResolvedValue({ error: null });
    authMocks.requestPasswordReset
      .mockReset()
      .mockResolvedValue({ error: null });
    authMocks.resetPassword.mockReset().mockResolvedValue({ error: null });
    refreshSessionMock.mockReset().mockResolvedValue(null);
  });

  it("logs in with email and refreshes the session", async () => {
    await expect(loginWithEmail("ada@example.com", "secret")).resolves.toEqual({
      error: null,
    });
    expect(authMocks.signIn.email).toHaveBeenCalledWith({
      email: "ada@example.com",
      password: "secret",
    });
    expect(refreshSessionMock).toHaveBeenCalledTimes(1);
  });

  it("returns a generic error when email login fails", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    authMocks.signIn.email.mockResolvedValue({
      error: { message: "Invalid credentials" },
    });

    await expect(loginWithEmail("ada@example.com", "wrong")).resolves.toEqual({
      error: "Errore durante il login",
    });
    expect(refreshSessionMock).not.toHaveBeenCalled();
  });

  it("handles rejected email login requests", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    authMocks.signIn.email.mockRejectedValue(new Error("network down"));

    await expect(loginWithEmail("ada@example.com", "secret")).resolves.toEqual({
      error: "Errore durante il login",
    });
  });

  it("logs in with Google and refreshes the session", async () => {
    await expect(loginWithGoogle()).resolves.toEqual({ error: null });
    expect(authMocks.signIn.social).toHaveBeenCalledWith({
      provider: "google",
      callbackURL: "/",
    });
    expect(refreshSessionMock).toHaveBeenCalledTimes(1);
  });

  it("returns a generic error when Google login fails", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    authMocks.signIn.social.mockResolvedValue({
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
    expect(authMocks.requestPasswordReset).not.toHaveBeenCalled();
  });

  it("requests a password reset for the given email", async () => {
    await expect(requestPasswordReset("ada@example.com")).resolves.toEqual({
      error: null,
    });
    expect(authMocks.requestPasswordReset).toHaveBeenCalledWith({
      email: "ada@example.com",
      redirectTo: "/reset-password",
    });
  });

  it("returns a generic error when the password reset request fails", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    authMocks.requestPasswordReset.mockResolvedValue({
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
    expect(authMocks.resetPassword).toHaveBeenCalledWith({
      newPassword: "new-password",
      token: "valid-token",
    });
  });

  it("returns a generic error when the password reset fails", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    authMocks.resetPassword.mockResolvedValue({
      error: { message: "Token expired" },
    });

    await expect(
      resetPassword("new-password", "expired-token"),
    ).resolves.toEqual({
      error: "Errore durante il reset della password.",
    });
  });
});
