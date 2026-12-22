import { beforeEach, describe, expect, it, vi } from "vitest";

import { POST as createScreenRecordingUpload } from "@src/pages/api/screen-recordings/index";

import { cleanupAfterEach } from "./helpers";

const databaseMocks = vi.hoisted(() => ({
  countRecentScreenRecordingsByIp: vi.fn(),
  createScreenRecording: vi.fn(),
}));

const storageMocks = vi.hoisted(() => ({
  isScreenRecordingStorageConfigured: vi.fn(),
  createSignedScreenRecordingUploadUrl: vi.fn(),
}));

const authMocks = vi.hoisted(() => ({
  getSession: vi.fn(),
}));

vi.mock("@src/lib/database", () => databaseMocks);
vi.mock("@src/lib/auth", () => ({ auth: { api: authMocks } }));
vi.mock("@src/lib/screenRecording/storage", () => storageMocks);

cleanupAfterEach();

const validMeta = {
  mimeType: "video/webm;codecs=vp9,opus",
  durationMs: 45_000,
  sizeBytes: 500_000,
  title: "  Demo  ",
};

function createContext(body: unknown) {
  const request = new Request("http://localhost/api/screen-recordings", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify(body),
  });
  return {
    request,
    clientAddress: "203.0.113.10",
  } as unknown as Parameters<typeof createScreenRecordingUpload>[0];
}

describe("POST /api/screen-recordings", () => {
  beforeEach(() => {
    vi.stubEnv("BETTER_AUTH_SECRET", "test-secret");
    storageMocks.isScreenRecordingStorageConfigured.mockReturnValue(true);
    storageMocks.createSignedScreenRecordingUploadUrl.mockResolvedValue(
      "https://storage.example/signed",
    );
    databaseMocks.countRecentScreenRecordingsByIp.mockResolvedValue(0);
    databaseMocks.createScreenRecording.mockResolvedValue({});
    authMocks.getSession.mockResolvedValue(null);
  });

  it("fails when storage is not configured", async () => {
    storageMocks.isScreenRecordingStorageConfigured.mockReturnValue(false);

    const response = await createScreenRecordingUpload(
      createContext(validMeta),
    );

    expect(response.status).toBe(500);
    expect(await response.json()).toEqual({
      data: null,
      error: "Screen recording storage is not configured",
    });
  });

  it("rejects invalid metadata before creating an upload", async () => {
    const response = await createScreenRecordingUpload(
      createContext({ ...validMeta, mimeType: "text/html" }),
    );

    expect(response.status).toBe(400);
    expect((await response.json()).error).toBe("Unsupported video format");
    expect(
      storageMocks.createSignedScreenRecordingUploadUrl,
    ).not.toHaveBeenCalled();
  });

  it("enforces the hourly rate limit per hashed ip", async () => {
    databaseMocks.countRecentScreenRecordingsByIp.mockResolvedValue(10);

    const response = await createScreenRecordingUpload(
      createContext(validMeta),
    );

    expect(response.status).toBe(429);
    expect((await response.json()).error).toBe(
      "Too many screen recordings, try again later",
    );
    expect(databaseMocks.countRecentScreenRecordingsByIp).toHaveBeenCalledWith(
      expect.stringMatching(/^[a-f0-9]{64}$/),
      expect.any(Date),
    );
    expect(
      storageMocks.createSignedScreenRecordingUploadUrl,
    ).not.toHaveBeenCalled();
  });

  it("creates a pending recording with a signed upload url", async () => {
    const response = await createScreenRecordingUpload(
      createContext(validMeta),
    );

    expect(response.status).toBe(201);
    const payload = await response.json();
    expect(payload.data.uploadUrl).toBe("https://storage.example/signed");
    expect(payload.data.id).toEqual(expect.any(String));
    expect(
      storageMocks.createSignedScreenRecordingUploadUrl,
    ).toHaveBeenCalledWith(`screen-recordings/${payload.data.id}/video.webm`);
    expect(databaseMocks.createScreenRecording).toHaveBeenCalledWith({
      id: payload.data.id,
      userId: null,
      path: `screen-recordings/${payload.data.id}/video.webm`,
      title: "Demo",
      mimeType: validMeta.mimeType,
      durationMs: validMeta.durationMs,
      sizeBytes: validMeta.sizeBytes,
      ipHash: expect.stringMatching(/^[a-f0-9]{64}$/),
    });
  });

  it("associates the recording with the logged in user", async () => {
    authMocks.getSession.mockResolvedValue({ user: { id: "user-42" } });

    const response = await createScreenRecordingUpload(
      createContext(validMeta),
    );

    expect(response.status).toBe(201);
    expect(databaseMocks.createScreenRecording).toHaveBeenCalledWith(
      expect.objectContaining({ userId: "user-42" }),
    );
  });
});
