import { beforeEach, describe, expect, it, vi } from "vitest";

import { GET as listRecordingsRoute } from "@src/pages/api/screen-recordings/index";

import {
  RECORDING_ID,
  RECORDING_URL,
  recordingRecord,
  recordingUser,
} from "./fixtures/recording";
import {
  databaseMock,
  getSessionUserMock,
  setupScreenRecordingMocks,
  supabaseMock,
} from "./mocks/screenRecording";

vi.mock(
  "astro:env/server",
  async () => (await import("../support/mocks/env")).envMock,
);
vi.mock(
  "@src/lib/database",
  async () => (await import("./mocks/screenRecording")).databaseMock,
);
vi.mock(
  "@src/lib/supabase",
  async () => (await import("./mocks/screenRecording")).supabaseMock,
);
vi.mock(
  "@src/lib/auth",
  async () => (await import("./mocks/screenRecording")).authModule,
);

const listReq = () =>
  ({
    request: new Request("http://localhost/api/screen-recordings"),
  }) as unknown as Parameters<typeof listRecordingsRoute>[0];

const publicRecording = {
  id: RECORDING_ID,
  userId: "user-1",
  title: "Demo",
  mimeType: "video/webm;codecs=vp9,opus",
  sizeBytes: 500_000,
  durationMs: 45_000,
  status: "pending",
  createdAt: "2026-01-15T12:00:00.000Z",
  url: RECORDING_URL,
};

describe("list screen recordings", () => {
  beforeEach(setupScreenRecordingMocks);

  it("returns the requester's recordings with public urls", async () => {
    getSessionUserMock.mockResolvedValue({ id: "user-1", role: "user" });
    databaseMock.listScreenRecordings.mockResolvedValue([recordingRecord]);
    const response = await listRecordingsRoute(listReq());

    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({
      data: { recordings: [publicRecording] },
    });
    expect(databaseMock.listScreenRecordings).toHaveBeenCalledWith({
      userId: "user-1",
      includeAll: false,
    });
    expect(databaseMock.listUsers).not.toHaveBeenCalled();
  });

  it("returns all recordings and the user directory for admins", async () => {
    getSessionUserMock.mockResolvedValue({ id: "admin-1", role: "admin" });
    databaseMock.listScreenRecordings.mockResolvedValue([recordingRecord]);
    databaseMock.listUsers.mockResolvedValue([recordingUser]);
    const response = await listRecordingsRoute(listReq());

    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({
      data: { recordings: [publicRecording], users: [recordingUser] },
    });
    expect(databaseMock.listScreenRecordings).toHaveBeenCalledWith({
      userId: "admin-1",
      includeAll: true,
    });
  });

  it("rejects unauthenticated requests", async () => {
    const response = await listRecordingsRoute(listReq());

    expect(response.status).toBe(403);
    expect(await response.json()).toEqual({
      data: null,
      error: "Unauthorized",
    });
    expect(databaseMock.listScreenRecordings).not.toHaveBeenCalled();
  });

  it("reports unconfigured storage", async () => {
    supabaseMock.getSupabaseConfig.mockReturnValue(null);
    const response = await listRecordingsRoute(listReq());

    expect(response.status).toBe(500);
    expect(await response.json()).toEqual({
      data: null,
      error: "Screen recording storage is not configured",
    });
  });

  it("logs database failures and returns the default error", async () => {
    const log = vi.spyOn(console, "error").mockImplementation(() => {});
    getSessionUserMock.mockResolvedValue({ id: "user-1", role: "user" });
    databaseMock.listScreenRecordings.mockRejectedValue(new Error("db down"));
    const response = await listRecordingsRoute(listReq());

    expect(response.status).toBe(500);
    expect(await response.json()).toEqual({
      data: null,
      error: "Failed to fetch screen recordings",
    });
    expect(log).toHaveBeenCalled();
  });
});
