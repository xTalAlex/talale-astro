import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import {
  createSignedScreenRecordingUploadUrl,
  deleteScreenRecordingObject,
  getPublicScreenRecordingUrl,
  getUploadedScreenRecordingInfo,
  isScreenRecordingStorageConfigured,
} from "@src/lib/screenRecording/storage";

import { cleanupAfterEach } from "./helpers";

const supabaseStorageMocks = vi.hoisted(() => ({
  getSupabaseConfig: vi.fn(),
}));

vi.mock("@src/lib/supabase", () => supabaseStorageMocks);

cleanupAfterEach();

describe("screen recording Supabase storage", () => {
  let createSignedUploadUrlMock: ReturnType<typeof vi.fn>;
  let listMock: ReturnType<typeof vi.fn>;
  let removeMock: ReturnType<typeof vi.fn>;
  let getPublicUrlMock: ReturnType<typeof vi.fn>;
  let fromMock: ReturnType<typeof vi.fn>;
  let fakeClient: { storage: { from: ReturnType<typeof vi.fn> } };

  beforeEach(() => {
    vi.stubEnv("SUPABASE_BUCKET", "box");

    createSignedUploadUrlMock = vi.fn();
    listMock = vi.fn();
    removeMock = vi.fn();
    getPublicUrlMock = vi.fn();
    fromMock = vi.fn(() => ({
      createSignedUploadUrl: createSignedUploadUrlMock,
      list: listMock,
      remove: removeMock,
      getPublicUrl: getPublicUrlMock,
    }));
    fakeClient = { storage: { from: fromMock } };
    supabaseStorageMocks.getSupabaseConfig.mockReturnValue({
      url: "https://projectref.supabase.co",
      client: fakeClient,
    });
  });

  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it("reports storage configuration", () => {
    expect(isScreenRecordingStorageConfigured()).toBe(true);

    vi.stubEnv("SUPABASE_BUCKET", "");
    expect(isScreenRecordingStorageConfigured()).toBe(false);

    vi.stubEnv("SUPABASE_BUCKET", "box");
    supabaseStorageMocks.getSupabaseConfig.mockReturnValue(null);
    expect(isScreenRecordingStorageConfigured()).toBe(false);
  });

  it("throws when storage is not configured", async () => {
    supabaseStorageMocks.getSupabaseConfig.mockReturnValue(null);

    await expect(
      createSignedScreenRecordingUploadUrl("id/video.webm"),
    ).rejects.toThrow("Screen recording storage is not configured");
    expect(fromMock).not.toHaveBeenCalled();
  });

  it("creates a signed upload url with the trimmed bucket", async () => {
    vi.stubEnv("SUPABASE_BUCKET", " box ");
    createSignedUploadUrlMock.mockResolvedValue({
      data: { signedUrl: "https://storage.example/signed" },
      error: null,
    });

    const url = await createSignedScreenRecordingUploadUrl("id/video.webm");

    expect(url).toBe("https://storage.example/signed");
    expect(fromMock).toHaveBeenCalledWith("box");
    expect(createSignedUploadUrlMock).toHaveBeenCalledWith("id/video.webm");
  });

  it("throws when creating a signed upload url fails", async () => {
    createSignedUploadUrlMock.mockResolvedValue({
      data: null,
      error: { message: "upload error" },
    });

    await expect(
      createSignedScreenRecordingUploadUrl("id/video.webm"),
    ).rejects.toThrow("Supabase signed upload failed: upload error");
  });

  it("throws when the signed upload response has no url", async () => {
    createSignedUploadUrlMock.mockResolvedValue({
      data: null,
      error: null,
    });

    await expect(
      createSignedScreenRecordingUploadUrl("id/video.webm"),
    ).rejects.toThrow("Supabase signed upload failed");
  });

  it("reads uploaded object metadata from the bucket list", async () => {
    listMock.mockResolvedValue({
      data: [
        { name: "other.webm", metadata: { size: 1, mimetype: "video/webm" } },
        {
          name: "video.webm",
          metadata: { size: 1234, mimetype: "video/webm" },
        },
      ],
      error: null,
    });

    const info = await getUploadedScreenRecordingInfo("id", "video.webm");

    expect(info).toEqual({ sizeBytes: 1234, mimeType: "video/webm" });
    expect(fromMock).toHaveBeenCalledWith("box");
    expect(listMock).toHaveBeenCalledWith("id", { limit: 10 });
  });

  it("returns null when the uploaded object is missing", async () => {
    listMock.mockResolvedValue({ data: [], error: null });

    const info = await getUploadedScreenRecordingInfo("id", "video.webm");

    expect(info).toBeNull();
  });

  it("falls back when uploaded object metadata is missing", async () => {
    listMock.mockResolvedValue({
      data: [{ name: "video.webm", metadata: null }],
      error: null,
    });

    const info = await getUploadedScreenRecordingInfo("id", "video.webm");

    expect(info).toEqual({ sizeBytes: 0, mimeType: "" });
  });

  it("throws when listing objects fails", async () => {
    listMock.mockResolvedValue({
      data: null,
      error: { message: "list error" },
    });

    await expect(
      getUploadedScreenRecordingInfo("id", "video.webm"),
    ).rejects.toThrow("Supabase object list failed: list error");
  });

  it("deletes a screen recording object", async () => {
    removeMock.mockResolvedValue({ error: null });

    await deleteScreenRecordingObject("id/video.webm");

    expect(fromMock).toHaveBeenCalledWith("box");
    expect(removeMock).toHaveBeenCalledWith(["id/video.webm"]);
  });

  it("throws when deleting an object fails", async () => {
    removeMock.mockResolvedValue({ error: { message: "delete error" } });

    await expect(deleteScreenRecordingObject("id/video.webm")).rejects.toThrow(
      "Supabase object delete failed: delete error",
    );
  });

  it("builds the public url of an object", () => {
    getPublicUrlMock.mockReturnValue({
      data: {
        publicUrl:
          "https://projectref.supabase.co/storage/v1/object/public/box/id/video.webm",
      },
    });

    expect(getPublicScreenRecordingUrl("id/video.webm")).toBe(
      "https://projectref.supabase.co/storage/v1/object/public/box/id/video.webm",
    );
    expect(fromMock).toHaveBeenCalledWith("box");
  });
});
