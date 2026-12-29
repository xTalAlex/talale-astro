import { vi } from "vitest";

import { RECORDING_URL } from "../fixtures/recording";

export const databaseMock = {
  countRecentScreenRecordingsByIp: vi.fn(),
  createScreenRecording: vi.fn(),
  deleteScreenRecording: vi.fn(),
  getScreenRecordingById: vi.fn(),
  getUserById: vi.fn(),
  listScreenRecordings: vi.fn(),
  listUsers: vi.fn(),
  updateScreenRecording: vi.fn(),
};

export const authApiMock = { getSession: vi.fn() };
export const getSessionUserMock = vi.fn();
export const authModule = {
  auth: { api: authApiMock },
  getSessionUser: getSessionUserMock,
};

export const supabaseMock = { getSupabaseConfig: vi.fn() };
export const storageFromMock = vi.fn();

export const storageSdkMock = {
  createSignedUploadUrl: vi.fn(),
  list: vi.fn(),
  remove: vi.fn(),
  getPublicUrl: vi.fn(),
};

export function setupScreenRecordingMocks() {
  vi.stubEnv("BETTER_AUTH_SECRET", "test-secret");
  vi.stubEnv("SUPABASE_BUCKET", "box");

  authApiMock.getSession.mockReset().mockResolvedValue(null);
  getSessionUserMock.mockReset().mockResolvedValue(null);
  databaseMock.countRecentScreenRecordingsByIp.mockReset().mockResolvedValue(0);
  databaseMock.createScreenRecording.mockReset().mockResolvedValue({});
  databaseMock.deleteScreenRecording.mockReset().mockResolvedValue({});
  databaseMock.getScreenRecordingById.mockReset().mockResolvedValue(null);
  databaseMock.getUserById.mockReset().mockResolvedValue(null);
  databaseMock.listScreenRecordings.mockReset().mockResolvedValue([]);
  databaseMock.listUsers.mockReset().mockResolvedValue([]);
  databaseMock.updateScreenRecording.mockReset().mockResolvedValue({});
  storageFromMock.mockReset().mockReturnValue(storageSdkMock);
  storageSdkMock.createSignedUploadUrl.mockReset().mockResolvedValue({
    data: { signedUrl: "https://storage.example/upload" },
    error: null,
  });
  storageSdkMock.list.mockReset().mockResolvedValue({
    data: [
      {
        name: "video.webm",
        metadata: { size: 500_000, mimetype: "video/webm" },
      },
    ],
    error: null,
  });
  storageSdkMock.remove.mockReset().mockResolvedValue({ error: null });
  storageSdkMock.getPublicUrl.mockReset().mockImplementation(() => ({
    data: { publicUrl: RECORDING_URL },
  }));
  supabaseMock.getSupabaseConfig.mockReset().mockReturnValue({
    url: "https://projectref.supabase.co",
    client: { storage: { from: storageFromMock } },
  });
}
