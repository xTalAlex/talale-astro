// @vitest-environment happy-dom
import { beforeEach, describe, expect, it, vi } from "vitest";
import { defineComponent, nextTick } from "vue";

import { useScreenRecorder } from "@src/lib/screenRecording/useScreenRecorder";

import { cleanupAfterEach, mountVueComponent } from "./helpers";

const controllerMocks = vi.hoisted(() => ({
  createRecorderController: vi.fn(),
}));
const uploadMocks = vi.hoisted(() => ({ uploadScreenRecording: vi.fn() }));
const notificationMocks = vi.hoisted(() => ({ notify: vi.fn() }));
vi.mock("@talale/screen-recorder", () => controllerMocks);
vi.mock("@src/lib/notificationStore", () => notificationMocks);
vi.mock("@src/lib/screenRecording/upload", async (importOriginal) => ({
  ...(await importOriginal<typeof import("@src/lib/screenRecording/upload")>()),
  uploadScreenRecording: uploadMocks.uploadScreenRecording,
}));
cleanupAfterEach();

const result = {
  blob: new Blob(["video"], { type: "video/webm" }),
  mimeType: "video/webm",
  durationMs: 5_000,
};
let snapshot: Record<string, unknown>;
let listener: (() => void) | null;
let fakeController: Record<string, ReturnType<typeof vi.fn>>;
let recorder: ReturnType<typeof useScreenRecorder> | null;
let app: Awaited<ReturnType<typeof mountVueComponent>> | null;

function patch(value: Record<string, unknown>): void {
  snapshot = { ...snapshot, ...value };
  listener?.();
}

const Harness = defineComponent({
  setup() {
    recorder = useScreenRecorder();
    return () => null;
  },
});

async function mountRecorder() {
  app = await mountVueComponent(Harness);
  await nextTick();
  return recorder as ReturnType<typeof useScreenRecorder>;
}

describe("useScreenRecorder", () => {
  beforeEach(() => {
    recorder = null;
    app = null;
    listener = null;
    snapshot = {
      status: "idle",
      recordingSupported: null,
      elapsedMs: 0,
      microphoneMuted: false,
      selectedMicrophoneId: "",
      microphones: [],
      microphonesLoading: false,
      microphonesError: null,
      result: null,
      previewUrl: null,
      error: null,
    };
    fakeController = {
      getSnapshot: vi.fn(() => snapshot),
      subscribe: vi.fn((callback) => {
        listener = callback;
        return vi.fn();
      }),
      checkBrowserSupport: vi.fn(() => patch({ recordingSupported: true })),
      loadMicrophones: vi.fn(async () =>
        patch({ microphones: [{ deviceId: "mic-1", label: "USB Mic" }] }),
      ),
      setSelectedMicrophoneId: vi.fn((id) =>
        patch({ selectedMicrophoneId: id }),
      ),
      setMicrophoneMuted: vi.fn((muted) => patch({ microphoneMuted: muted })),
      start: vi.fn(async () => {
        patch({ status: "recording" });
        return true;
      }),
      stop: vi.fn(async () =>
        patch({ status: "stopped", result, previewUrl: "blob:preview" }),
      ),
      togglePause: vi.fn(() => patch({ status: "paused" })),
      discard: vi.fn(() =>
        patch({ status: "idle", result: null, previewUrl: null }),
      ),
      dispose: vi.fn(),
    };
    controllerMocks.createRecorderController.mockReturnValue(fakeController);
    uploadMocks.uploadScreenRecording.mockResolvedValue(
      "https://storage.example/video.webm",
    );
  });

  it("binds controller state and actions", async () => {
    const state = await mountRecorder();
    expect(controllerMocks.createRecorderController).toHaveBeenCalledWith(
      expect.objectContaining({ preview: true }),
    );
    expect(fakeController.checkBrowserSupport).toHaveBeenCalled();
    expect(state.snapshot.value.recordingSupported).toBe(true);
    await state.loadMicrophones();
    expect(state.snapshot.value.microphones).toHaveLength(1);
    state.setSelectedMicrophoneId("mic-1");
    state.toggleMicrophoneMuted(true);
    expect(fakeController.setSelectedMicrophoneId).toHaveBeenCalledWith(
      "mic-1",
    );
    expect(fakeController.setMicrophoneMuted).toHaveBeenLastCalledWith(true);
    state.toggleMicrophoneMuted();
    expect(fakeController.setMicrophoneMuted).toHaveBeenLastCalledWith(false);
    await expect(state.start()).resolves.toBe(true);
    expect(state.snapshot.value.status).toBe("recording");
    state.togglePause();
    expect(state.snapshot.value.status).toBe("paused");
    await state.stop();
    expect(state.snapshot.value.status).toBe("stopped");
    state.discard();
    expect(fakeController.discard).toHaveBeenCalled();
    app?.unmount();
    expect(fakeController.dispose).toHaveBeenCalledTimes(1);
  });

  it("returns false when start is cancelled or fails", async () => {
    const state = await mountRecorder();
    fakeController.start.mockResolvedValueOnce(false);
    await expect(state.start()).resolves.toBe(false);
    fakeController.start.mockRejectedValueOnce(new Error("denied"));
    fakeController.loadMicrophones.mockRejectedValueOnce(new Error("denied"));
    await expect(state.start()).resolves.toBe(false);
    await expect(state.loadMicrophones()).resolves.toBeUndefined();
    expect(state.snapshot.value.status).toBe("idle");
  });

  it("uploads the preview, keeps the url and resets on discard", async () => {
    const state = await mountRecorder();
    await state.start();
    await state.stop();
    await expect(state.uploadPreview("Titolo")).resolves.toBe(true);
    expect(uploadMocks.uploadScreenRecording).toHaveBeenCalledWith(
      expect.objectContaining({ title: "Titolo", durationMs: 5_000 }),
    );
    expect(state.upload).toMatchObject({
      uploading: false,
      percent: 0,
      error: "",
      url: "https://storage.example/video.webm",
    });
    expect(fakeController.discard).not.toHaveBeenCalled();
    state.discard();
    expect(state.upload).toMatchObject({
      uploading: false,
      percent: 0,
      error: "",
      url: "",
    });
  });

  it("keeps raw upload errors and allows retrying", async () => {
    const state = await mountRecorder();
    await state.start();
    await state.stop();
    uploadMocks.uploadScreenRecording.mockRejectedValueOnce(
      new Error("Upload failed"),
    );
    await expect(state.uploadPreview("Titolo")).resolves.toBe(false);
    expect(state.snapshot.value.status).toBe("stopped");
    expect(state.upload.error).toBe("Upload failed");
    expect(state.upload.url).toBe("");
    expect(notificationMocks.notify).toHaveBeenCalledWith(
      "Upload failed",
      "Registrazione schermo",
      "error",
    );
    await expect(state.uploadPreview("Titolo")).resolves.toBe(true);
    expect(state.upload.error).toBe("");
    expect(state.upload.url).toBe("https://storage.example/video.webm");
  });

  it("notifies recorder errors and ignores cancellations", async () => {
    await mountRecorder();
    const { onError } =
      controllerMocks.createRecorderController.mock.calls[0][0];
    patch({ status: "error" });
    onError({ code: "permission-denied", message: "denied" });
    expect(notificationMocks.notify).toHaveBeenCalledWith(
      "Permesso schermo o microfono negato. Controlla le impostazioni del browser e riprova.",
      "Registrazione schermo",
      "error",
    );
    notificationMocks.notify.mockClear();
    onError({ code: "cancelled", message: "cancelled" });
    expect(notificationMocks.notify).not.toHaveBeenCalled();
  });

  it("notifies microphone errors as warnings", async () => {
    await mountRecorder();
    const { onError } =
      controllerMocks.createRecorderController.mock.calls[0][0];
    patch({
      microphonesError: { code: "permission-denied", message: "denied" },
    });
    onError({ code: "permission-denied", message: "denied" });
    expect(notificationMocks.notify).toHaveBeenCalledWith(
      "Permesso microfono negato.",
      "Registrazione schermo",
      "warning",
    );
  });
});
