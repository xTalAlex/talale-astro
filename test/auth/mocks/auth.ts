import { vi } from "vitest";

export const authClientMock = {
  signIn: {
    email: vi.fn(),
    social: vi.fn(),
  },
  requestPasswordReset: vi.fn(),
  resetPassword: vi.fn(),
  signOut: vi.fn(),
};

export const refreshSessionMock = vi.fn();

export const authActionsMock = {
  loginWithEmail: vi.fn(),
  loginWithGoogle: vi.fn(),
  requestPasswordReset: vi.fn(),
};

export function setupAuthMocks() {
  authClientMock.signIn.email.mockReset().mockResolvedValue({ error: null });
  authClientMock.signIn.social.mockReset().mockResolvedValue({ error: null });
  authClientMock.requestPasswordReset
    .mockReset()
    .mockResolvedValue({ error: null });
  authClientMock.resetPassword.mockReset().mockResolvedValue({ error: null });
  refreshSessionMock.mockReset().mockResolvedValue(null);
  authActionsMock.loginWithEmail.mockReset().mockResolvedValue({ error: null });
  authActionsMock.loginWithGoogle
    .mockReset()
    .mockResolvedValue({ error: null });
  authActionsMock.requestPasswordReset
    .mockReset()
    .mockResolvedValue({ error: null });
}
