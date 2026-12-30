import { beforeEach, describe, expect, it, vi } from "vitest";

import { getScreenRecordingForRequest } from "@src/lib/screenRecording/api/get";

import {
  RECORDING_ID,
  RECORDING_URL,
  recordingRecord,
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

describe("get screen recording", () => {
  beforeEach(setupScreenRecordingMocks);

  it("returns a ready recording with its public url", async () => {
    databaseMock.getScreenRecordingById.mockResolvedValue({
      ...recordingRecord,
      status: "ready",
    });

    const result = await getScreenRecordingForRequest(RECORDING_ID);

    expect(result).toEqual({
      status: 200,
      data: {
        recording: {
          id: RECORDING_ID,
          title: "Demo",
          url: RECORDING_URL,
        },
      },
      error: "",
    });
    expect(databaseMock.getScreenRecordingById).toHaveBeenCalledWith(
      RECORDING_ID,
    );
  });

  it("falls back to a default title when missing", async () => {
    databaseMock.getScreenRecordingById.mockResolvedValue({
      ...recordingRecord,
      status: "ready",
      title: null,
    });

    const result = await getScreenRecordingForRequest(RECORDING_ID);

    expect(result.data?.recording.title).toBe("Registrazione schermo");
  });

  it("returns not found for missing, pending or invalid ids", async () => {
    const missing = await getScreenRecordingForRequest(RECORDING_ID);
    databaseMock.getScreenRecordingById.mockResolvedValue(recordingRecord);
    const pending = await getScreenRecordingForRequest(RECORDING_ID);
    databaseMock.getScreenRecordingById.mockClear();
    const emptyId = await getScreenRecordingForRequest("");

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

    const result = await getScreenRecordingForRequest(RECORDING_ID);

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

    const result = await getScreenRecordingForRequest(RECORDING_ID);

    expect(result).toEqual({
      status: 500,
      data: null,
      error: "Failed to load screen recording",
    });
    expect(log).toHaveBeenCalled();
  });
});
