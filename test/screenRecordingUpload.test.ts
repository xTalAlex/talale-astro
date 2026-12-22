import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import {
  getScreenRecordingUploadErrorMessage,
  uploadScreenRecording,
} from "@src/lib/screenRecording/upload";

import { cleanupAfterEach } from "./helpers";

cleanupAfterEach();

const GENERIC_ERROR = "Errore durante il caricamento del video. Riprova.";

interface FakeXhr {
  open: ReturnType<typeof vi.fn>;
  setRequestHeader: ReturnType<typeof vi.fn>;
  send: ReturnType<typeof vi.fn>;
  upload: { onprogress: ((event: ProgressEvent) => void) | null };
  onload: (() => void) | null;
  onerror: (() => void) | null;
  onabort: (() => void) | null;
  status: number;
}

function createFakeXhrHarness() {
  let currentXhr: FakeXhr | null = null;
  const constructor = vi.fn(function FakeXMLHttpRequest() {
    const xhr: FakeXhr = {
      open: vi.fn(),
      setRequestHeader: vi.fn(),
      send: vi.fn(),
      upload: { onprogress: null },
      onload: null,
      onerror: null,
      onabort: null,
      status: 200,
    };
    currentXhr = xhr;
    return xhr;
  });
  return {
    constructor,
    getCurrent: () => currentXhr,
  };
}

function jsonResponse(status: number, body: unknown) {
  return {
    ok: status >= 200 && status < 300,
    status,
    json: async () => body,
  };
}

function createResponse() {
  return jsonResponse(201, {
    data: {
      id: "recording-1",
      uploadUrl: "https://storage.example/upload",
    },
  });
}

function completeResponse() {
  return jsonResponse(200, {
    data: { url: "https://storage.example/public/video.webm" },
  });
}

function uploadBlob() {
  return uploadScreenRecording({
    blob: new Blob(["video-bytes"], { type: "video/webm" }),
    mimeType: "video/webm",
    durationMs: 1000,
  });
}

describe("screen recording upload", () => {
  let fetchMock: ReturnType<typeof vi.fn>;

  beforeEach(() => {
    fetchMock = vi.fn();
    vi.stubGlobal("fetch", fetchMock);
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("maps statuses and missing status to user-facing messages", () => {
    const cases: Array<[number | undefined, string]> = [
      [429, "Hai raggiunto il limite di registrazioni. Riprova più tardi."],
      [400, "Il video non è valido. Prova a registrarlo di nuovo."],
      [404, "Caricamento non trovato. Prova a salvare di nuovo."],
      [409, "Caricamento non trovato. Prova a salvare di nuovo."],
      [
        500,
        "Servizio video temporaneamente non disponibile. Riprova più tardi.",
      ],
      [418, GENERIC_ERROR],
      [undefined, GENERIC_ERROR],
    ];

    cases.forEach(([status, message]) => {
      expect(getScreenRecordingUploadErrorMessage(status)).toBe(message);
    });
  });

  it("creates the upload, PUTs the blob and completes the recording", async () => {
    const harness = createFakeXhrHarness();
    vi.stubGlobal("XMLHttpRequest", harness.constructor);
    fetchMock
      .mockResolvedValueOnce(createResponse())
      .mockResolvedValueOnce(completeResponse());
    const onProgress = vi.fn();
    const blob = new Blob(["video-bytes"], { type: "video/webm" });

    const promise = uploadScreenRecording({
      blob,
      mimeType: "video/webm",
      durationMs: 12_000,
      title: "  Demo  ",
      onProgress,
    });
    await vi.waitFor(() => expect(harness.getCurrent()).not.toBeNull());
    const xhr = harness.getCurrent() as FakeXhr;
    xhr.upload.onprogress?.({
      lengthComputable: true,
      loaded: 50,
      total: 100,
    } as ProgressEvent);
    xhr.onload?.();

    await expect(promise).resolves.toBe(
      "https://storage.example/public/video.webm",
    );
    expect(fetchMock.mock.calls[0][0]).toBe("/api/screen-recordings");
    expect(JSON.parse(fetchMock.mock.calls[0][1].body)).toEqual({
      mimeType: "video/webm",
      durationMs: 12_000,
      sizeBytes: blob.size,
      title: "Demo",
    });
    expect(xhr.open).toHaveBeenCalledWith(
      "PUT",
      "https://storage.example/upload",
    );
    expect(xhr.setRequestHeader).toHaveBeenCalledWith(
      "Content-Type",
      "video/webm",
    );
    expect(xhr.send).toHaveBeenCalledWith(blob);
    expect(fetchMock.mock.calls[1][0]).toBe(
      "/api/screen-recordings/recording-1/complete",
    );
    expect(onProgress).toHaveBeenCalledWith(50);
    expect(onProgress).toHaveBeenCalledWith(100);
  });

  it("throws the generic message when the create request fails on the network", async () => {
    fetchMock.mockRejectedValueOnce(new TypeError("Failed to fetch"));

    await expect(uploadBlob()).rejects.toThrow(GENERIC_ERROR);
  });

  it("throws the mapped message when creating the upload fails", async () => {
    fetchMock.mockResolvedValueOnce(jsonResponse(429, {}));

    await expect(uploadBlob()).rejects.toThrow(
      "Hai raggiunto il limite di registrazioni. Riprova più tardi.",
    );
  });

  it("throws the generic message when the storage upload fails", async () => {
    const harness = createFakeXhrHarness();
    vi.stubGlobal("XMLHttpRequest", harness.constructor);
    fetchMock.mockResolvedValueOnce(createResponse());

    const promise = uploadBlob();
    await vi.waitFor(() => expect(harness.getCurrent()).not.toBeNull());
    const xhr = harness.getCurrent() as FakeXhr;
    xhr.status = 403;
    xhr.onload?.();

    await expect(promise).rejects.toThrow(GENERIC_ERROR);
  });

  it("throws a mapped message when completing the upload fails", async () => {
    const harness = createFakeXhrHarness();
    vi.stubGlobal("XMLHttpRequest", harness.constructor);
    fetchMock
      .mockResolvedValueOnce(createResponse())
      .mockResolvedValueOnce(jsonResponse(500, {}));

    const promise = uploadBlob();
    await vi.waitFor(() => expect(harness.getCurrent()).not.toBeNull());
    (harness.getCurrent() as FakeXhr).onload?.();

    await expect(promise).rejects.toThrow(
      "Servizio video temporaneamente non disponibile. Riprova più tardi.",
    );
  });
});
