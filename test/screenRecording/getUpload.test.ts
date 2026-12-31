import { beforeEach, describe, expect, it, vi } from "vitest";

import { getScreenRecordingForRequest } from "@src/lib/screenRecording/api/get";

import {
  RECORDING_ID,
  RECORDING_URL,
  recordingRecord,
  recordingUser,
} from "./fixtures/recording";
import {
  databaseMock,
  setupScreenRecordingMocks,
  storageSdkMock,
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

const request = () => new Request("http://localhost/screen-recordings/rec-1");

const readyRecord = {
  ...recordingRecord,
  status: "ready",
  user: { id: recordingUser.id, name: "Ada", image: null },
};

describe("get screen recording", () => {
  beforeEach(setupScreenRecordingMocks);

  it("returns a ready recording with public data", async () => {
    databaseMock.getScreenRecordingById.mockResolvedValue(readyRecord);

    const result = await getScreenRecordingForRequest(RECORDING_ID, request());

    expect(result).toEqual({
      status: 200,
      data: {
        recording: {
          id: RECORDING_ID,
          title: "Demo",
          url: RECORDING_URL,
          createdAt: "2026-01-15T12:00:00.000Z",
          durationMs: 45_000,
          sizeBytes: 500_000,
          mimeType: "video/webm;codecs=vp9,opus",
          owner: { id: "user-1", name: "Ada", image: null },
        },
      },
      error: "",
    });
    expect(databaseMock.getScreenRecordingById).toHaveBeenCalledWith(
      RECORDING_ID,
      { includeUser: true },
    );
  });

  it("falls back to a default title when missing", async () => {
    databaseMock.getScreenRecordingById.mockResolvedValue({
      ...readyRecord,
      title: null,
    });

    const result = await getScreenRecordingForRequest(RECORDING_ID, request());

    expect(result.data?.recording.title).toBe("Registrazione schermo");
  });

  it("returns not found for missing, pending or invalid ids", async () => {
    const missing = await getScreenRecordingForRequest(RECORDING_ID, request());
    databaseMock.getScreenRecordingById.mockResolvedValue(recordingRecord);
    const pending = await getScreenRecordingForRequest(RECORDING_ID, request());
    databaseMock.getScreenRecordingById.mockClear();
    const emptyId = await getScreenRecordingForRequest("", request());

    expect(missing).toEqual({
      status: 404,
      data: null,
      error: "Screen recording not found",
    });
    expect(pending).toEqual(missing);
    expect(emptyId).toEqual(missing);
    expect(databaseMock.getScreenRecordingById).not.toHaveBeenCalled();
    expect(storageSdkMock.getPublicUrl).not.toHaveBeenCalled();
  });

  it("returns not found when storage is not configured", async () => {
    supabaseMock.getSupabaseConfig.mockReturnValue(null);

    const result = await getScreenRecordingForRequest(RECORDING_ID, request());

    expect(result).toEqual({
      status: 404,
      data: null,
      error: "Screen recording not found",
    });
    expect(databaseMock.getScreenRecordingById).not.toHaveBeenCalled();
  });

  it("logs database failures and returns a server error", async () => {
    const log = vi.spyOn(console, "error").mockImplementation(() => {});
    databaseMock.getScreenRecordingById.mockRejectedValue(new Error("db down"));

    const result = await getScreenRecordingForRequest(RECORDING_ID, request());

    expect(result).toEqual({
      status: 500,
      data: null,
      error: "Failed to load screen recording",
    });
    expect(log).toHaveBeenCalled();
  });
});
