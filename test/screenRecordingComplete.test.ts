import { beforeEach, describe, expect, it, vi } from "vitest";

import { POST as completeScreenRecording } from "@src/pages/api/screen-recordings/[id]/complete";

import { cleanupAfterEach } from "./helpers";

const databaseMocks = vi.hoisted(() => ({
  getScreenRecordingById: vi.fn(),
  updateScreenRecordingStatus: vi.fn(),
}));

const storageMocks = vi.hoisted(() => ({
  isScreenRecordingStorageConfigured: vi.fn(),
  getUploadedScreenRecordingInfo: vi.fn(),
  deleteScreenRecordingObject: vi.fn(),
  getPublicScreenRecordingUrl: vi.fn(),
}));

vi.mock("@src/lib/database", () => databaseMocks);
vi.mock("@src/lib/screenRecording/storage", () => storageMocks);

cleanupAfterEach();

const RECORDING_ID = "recording-1";
const RECORDING_PATH = `screen-recordings/${RECORDING_ID}/video.webm`;
const PUBLIC_URL = `https://storage.example/public/${RECORDING_PATH}`;

function createContext(id = RECORDING_ID) {
  return {
    params: { id },
  } as unknown as Parameters<typeof completeScreenRecording>[0];
}

function mockRecording(status: string | null) {
  databaseMocks.getScreenRecordingById.mockResolvedValue(
    status === null ? null : { id: RECORDING_ID, path: RECORDING_PATH, status },
  );
}

describe("POST /api/screen-recordings/:id/complete", () => {
  beforeEach(() => {
    storageMocks.isScreenRecordingStorageConfigured.mockReturnValue(true);
    storageMocks.getUploadedScreenRecordingInfo.mockResolvedValue({
      sizeBytes: 500_000,
      mimeType: "video/webm",
    });
    storageMocks.deleteScreenRecordingObject.mockResolvedValue(undefined);
    storageMocks.getPublicScreenRecordingUrl.mockReturnValue(PUBLIC_URL);
    databaseMocks.getScreenRecordingById.mockResolvedValue(null);
    databaseMocks.updateScreenRecordingStatus.mockResolvedValue({});
  });

  it("returns 404 for an unknown recording", async () => {
    const response = await completeScreenRecording(createContext("missing"));

    expect(response.status).toBe(404);
    expect(await response.json()).toEqual({
      data: null,
      error: "Screen recording not found",
    });
  });

  it("returns the public url for an already completed recording", async () => {
    mockRecording("ready");

    const response = await completeScreenRecording(createContext());

    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({ data: { url: PUBLIC_URL } });
    expect(storageMocks.getUploadedScreenRecordingInfo).not.toHaveBeenCalled();
  });

  it("rejects when the uploaded object is missing", async () => {
    mockRecording("pending");
    storageMocks.getUploadedScreenRecordingInfo.mockResolvedValue(null);

    const response = await completeScreenRecording(createContext());

    expect(response.status).toBe(409);
    expect((await response.json()).error).toBe(
      "Uploaded screen recording not found",
    );
    expect(storageMocks.getUploadedScreenRecordingInfo).toHaveBeenCalledWith(
      `screen-recordings/${RECORDING_ID}`,
      "video.webm",
    );
  });

  it("deletes invalid uploads and marks them rejected", async () => {
    mockRecording("pending");
    storageMocks.getUploadedScreenRecordingInfo.mockResolvedValue({
      sizeBytes: 500_000,
      mimeType: "text/html",
    });

    const response = await completeScreenRecording(createContext());

    expect(response.status).toBe(400);
    expect((await response.json()).error).toBe(
      "Invalid uploaded screen recording",
    );
    expect(storageMocks.deleteScreenRecordingObject).toHaveBeenCalledWith(
      RECORDING_PATH,
    );
    expect(databaseMocks.updateScreenRecordingStatus).toHaveBeenCalledWith(
      RECORDING_ID,
      { status: "rejected" },
    );
  });

  it("marks a valid upload as ready and returns its url", async () => {
    mockRecording("pending");

    const response = await completeScreenRecording(createContext());

    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({ data: { url: PUBLIC_URL } });
    expect(databaseMocks.updateScreenRecordingStatus).toHaveBeenCalledWith(
      RECORDING_ID,
      { status: "ready", sizeBytes: 500_000 },
    );
  });
});
