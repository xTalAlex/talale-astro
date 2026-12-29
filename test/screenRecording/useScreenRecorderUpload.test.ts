// @vitest-environment happy-dom
import { beforeEach, describe, expect, it, vi } from "vitest";

import { notificationNotifyMock } from "../notifications/mocks/notificationStore";

import { mountUseScreenRecorder } from "./fixtures/useScreenRecorder";
import { setupRecorderControllerMock } from "./mocks/recorderController";
import { setupUploadMock } from "./mocks/upload";

vi.mock(
  "@talale/screen-recorder",
  async () =>
    (await import("./mocks/recorderController")).recorderControllerModule,
);
vi.mock(
  "@src/lib/notificationStore",
  async () =>
    (await import("../notifications/mocks/notificationStore"))
      .notificationStoreModule,
);
vi.mock("@src/lib/screenRecording/upload", async (importOriginal) => ({
  ...(await importOriginal<typeof import("@src/lib/screenRecording/upload")>()),
  uploadScreenRecording: (await import("./mocks/upload"))
    .uploadScreenRecordingMock,
}));

describe("useScreenRecorder upload", () => {
  let controller: ReturnType<typeof setupRecorderControllerMock>["controller"];
  let uploadMock: ReturnType<typeof setupUploadMock>;

  beforeEach(() => {
    controller = setupRecorderControllerMock().controller;
    uploadMock = setupUploadMock();
  });

  it("uploads the preview, keeps the url and resets on discard", async () => {
    const { recorder: state } = await mountUseScreenRecorder();
    await state.start();
    await state.stop();
    await expect(state.uploadPreview("Titolo")).resolves.toBe(true);

    expect(uploadMock).toHaveBeenCalledWith(
      expect.objectContaining({ title: "Titolo", durationMs: 5_000 }),
    );
    expect(state.upload).toMatchObject({
      uploading: false,
      percent: 0,
      error: "",
      url: "https://storage.example/video.webm",
    });
    expect(controller.discard).not.toHaveBeenCalled();
    state.discard();
    expect(state.upload).toMatchObject({
      uploading: false,
      percent: 0,
      error: "",
      url: "",
    });
  });

  it("keeps raw upload errors and allows retrying", async () => {
    const { recorder: state } = await mountUseScreenRecorder();
    await state.start();
    await state.stop();
    uploadMock.mockRejectedValueOnce(new Error("Upload failed"));

    await expect(state.uploadPreview("Titolo")).resolves.toBe(false);
    expect(state.snapshot.value.status).toBe("stopped");
    expect(state.upload.error).toBe("Upload failed");
    expect(state.upload.url).toBe("");
    expect(notificationNotifyMock).toHaveBeenCalledWith(
      "Upload failed",
      "Registrazione schermo",
      "error",
    );
    await expect(state.uploadPreview("Titolo")).resolves.toBe(true);
    expect(state.upload.error).toBe("");
    expect(state.upload.url).toBe("https://storage.example/video.webm");
  });
});
