// @vitest-environment happy-dom
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { nextTick } from "vue";

import ScreenRecorder from "@src/components/vue/ScreenRecorder.vue";
import { onAppEvent } from "@src/lib/appEvents";
import { clearNotification, notification } from "@src/lib/notificationStore";
import {
  MAX_SCREEN_RECORDING_DURATION_MS,
  SCREEN_RECORDING_SIZE_BUDGET_BYTES,
} from "@src/lib/screenRecording/constants";

import { cleanupAfterEach, mountVueComponent } from "./helpers";

const recorderMocks = vi.hoisted(() => ({
  createRecorderSession: vi.fn(),
  isRecordingSupported: vi.fn(),
  listMicrophones: vi.fn(),
}));
const uploadMocks = vi.hoisted(() => ({ uploadScreenRecording: vi.fn() }));

vi.mock("@talale/screen-recorder", () => recorderMocks);
vi.mock("@src/lib/screenRecording/upload", () => uploadMocks);

cleanupAfterEach();

interface SessionCallbacks {
  maxDurationMs: number;
  sizeBudgetBytes: number;
  onElapsed: (ms: number) => void;
  onStopped: (result: {
    blob: Blob;
    mimeType: string;
    durationMs: number;
  }) => void;
  onError: (error: unknown) => void;
}

interface FakeSession {
  start: ReturnType<typeof vi.fn>;
  stop: ReturnType<typeof vi.fn>;
  pause: ReturnType<typeof vi.fn>;
  resume: ReturnType<typeof vi.fn>;
  setMicrophoneMuted: ReturnType<typeof vi.fn>;
  dispose: ReturnType<typeof vi.fn>;
}

function createRecordingResult(durationMs = 12_000) {
  return {
    blob: new Blob(["video-data"], { type: "video/webm" }),
    mimeType: "video/webm;codecs=vp9,opus",
    durationMs,
  };
}

function findButton(text: string): HTMLButtonElement | null {
  const buttons = Array.from(document.querySelectorAll("button"));
  return (
    (buttons.find((button) => button.textContent?.includes(text)) as
      HTMLButtonElement | undefined) ?? null
  );
}

describe("ScreenRecorder", () => {
  let app: Awaited<ReturnType<typeof mountVueComponent>> | null = null;
  let sessionOptions: SessionCallbacks | null = null;
  let fakeSession: FakeSession;
  let revokeObjectUrlMock: ReturnType<typeof vi.fn>;

  const mountRecorder = async () => {
    app = await mountVueComponent(ScreenRecorder);
    return app;
  };

  const openSetup = async () => {
    findButton("Allega registrazione")?.click();
    await vi.waitFor(() =>
      expect(findButton("Avvia registrazione")).not.toBeNull(),
    );
  };

  const startRecording = async () => {
    await openSetup();
    findButton("Avvia registrazione")?.click();
    await vi.waitFor(() => expect(findButton("Ferma")).not.toBeNull());
  };

  const emitElapsed = async (ms: number) => {
    sessionOptions?.onElapsed(ms);
    await nextTick();
  };

  const emitStopped = async (result = createRecordingResult()) => {
    sessionOptions?.onStopped(result);
    await vi.waitFor(() =>
      expect(document.querySelector("video")).not.toBeNull(),
    );
  };

  beforeEach(() => {
    Object.defineProperty(URL, "createObjectURL", {
      value: vi.fn(() => "blob:preview-url"),
      configurable: true,
      writable: true,
    });
    revokeObjectUrlMock = vi.fn();
    Object.defineProperty(URL, "revokeObjectURL", {
      value: revokeObjectUrlMock,
      configurable: true,
      writable: true,
    });

    clearNotification();
    sessionOptions = null;
    fakeSession = {
      start: vi.fn().mockResolvedValue(true),
      stop: vi.fn().mockResolvedValue(undefined),
      pause: vi.fn(),
      resume: vi.fn(),
      setMicrophoneMuted: vi.fn(),
      dispose: vi.fn(),
    };
    recorderMocks.isRecordingSupported.mockReturnValue(true);
    recorderMocks.createRecorderSession.mockImplementation(
      (options: SessionCallbacks) => {
        sessionOptions = options;
        return fakeSession;
      },
    );
    recorderMocks.listMicrophones.mockResolvedValue([
      { deviceId: "mic-1", label: "Built-in Mic" },
    ]);
    uploadMocks.uploadScreenRecording.mockResolvedValue(
      "https://storage.example/public/video.webm",
    );
  });

  afterEach(() => {
    app?.unmount();
    app = null;
  });

  it("shows a disabled button when recording is unsupported", async () => {
    recorderMocks.isRecordingSupported.mockReturnValue(false);

    await mountRecorder();

    const button = findButton("Allega registrazione");
    expect(button?.disabled).toBe(true);
    expect(button?.title).toContain("non supportata");
  });

  it("configures the recorder session with the app limits", async () => {
    await mountRecorder();

    expect(recorderMocks.createRecorderSession).toHaveBeenCalledWith(
      expect.objectContaining({
        maxDurationMs: MAX_SCREEN_RECORDING_DURATION_MS,
        sizeBudgetBytes: SCREEN_RECORDING_SIZE_BUDGET_BYTES,
        onElapsed: expect.any(Function),
        onStopped: expect.any(Function),
        onError: expect.any(Function),
      }),
    );
  });

  it("records, updates the timer and stops into the preview", async () => {
    await mountRecorder();
    await startRecording();

    expect(fakeSession.start).toHaveBeenCalledWith({
      microphoneDeviceId: undefined,
      microphoneMuted: false,
    });
    expect(document.body.textContent).toContain("00:00 / 10:00");

    await emitElapsed(1000);
    expect(document.body.textContent).toContain("00:01 / 10:00");

    findButton("Ferma")?.click();
    expect(fakeSession.stop).toHaveBeenCalledTimes(1);
    await emitStopped(createRecordingResult(MAX_SCREEN_RECORDING_DURATION_MS));

    expect(findButton("Salva")).not.toBeNull();
    expect(findButton("Elimina")).not.toBeNull();
  });

  it("pauses and resumes recording", async () => {
    await mountRecorder();
    await startRecording();
    await emitElapsed(1000);
    expect(document.body.textContent).toContain("00:01 / 10:00");

    findButton("Pausa")?.click();
    await nextTick();
    expect(fakeSession.pause).toHaveBeenCalledTimes(1);
    expect(findButton("Riprendi")).not.toBeNull();

    findButton("Riprendi")?.click();
    await nextTick();
    expect(fakeSession.resume).toHaveBeenCalledTimes(1);
    expect(findButton("Pausa")).not.toBeNull();
  });

  it("passes the selected microphone and mute option", async () => {
    await mountRecorder();
    await openSetup();

    expect(recorderMocks.listMicrophones).toHaveBeenCalledWith({
      defaultLabelPrefix: "Microfono",
    });
    const select = document.querySelector(
      'select[aria-label="Microfono"]',
    ) as HTMLSelectElement;
    await nextTick();
    select.value = "mic-1";
    select.dispatchEvent(new Event("change", { bubbles: true }));
    const muteToggle = document.querySelector(
      'input[type="checkbox"]',
    ) as HTMLInputElement;
    muteToggle.click();
    await nextTick();
    findButton("Avvia registrazione")?.click();
    await vi.waitFor(() => expect(findButton("Ferma")).not.toBeNull());

    expect(fakeSession.start).toHaveBeenCalledWith({
      microphoneDeviceId: "mic-1",
      microphoneMuted: true,
    });
    expect(fakeSession.setMicrophoneMuted).toHaveBeenCalledWith(true);
    (
      document.querySelector(
        'button[aria-label="Attiva microfono"]',
      ) as HTMLButtonElement
    ).click();
    await nextTick();
    expect(fakeSession.setMicrophoneMuted).toHaveBeenLastCalledWith(false);
  });

  it("previews, edits the title and uploads the recording", async () => {
    const recordedResult = createRecordingResult(5000);
    const recordedHandler = vi.fn();
    const stopListening = onAppEvent("videoRecorded", recordedHandler);

    await mountRecorder();
    await startRecording();
    await emitElapsed(5000);
    expect(document.body.textContent).toContain("00:05 / 10:00");

    findButton("Ferma")?.click();
    await emitStopped(recordedResult);
    expect(document.querySelector("video")?.getAttribute("src")).toBe(
      "blob:preview-url",
    );

    const titleInput = document.querySelector(
      'input[aria-label="Titolo video"]',
    ) as HTMLInputElement;
    expect(titleInput.value).toBe("Video messaggio");
    titleInput.value = "Messaggio per Alessandro";
    titleInput.dispatchEvent(new Event("input", { bubbles: true }));
    await nextTick();

    findButton("Salva")?.click();
    await vi.waitFor(() =>
      expect(recordedHandler).toHaveBeenCalledWith({
        shareUrl: "https://storage.example/public/video.webm",
      }),
    );
    await vi.waitFor(() => expect(document.querySelector("video")).toBeNull());
    expect(uploadMocks.uploadScreenRecording).toHaveBeenCalledWith(
      expect.objectContaining({
        blob: recordedResult.blob,
        mimeType: recordedResult.mimeType,
        durationMs: 5000,
        title: "Messaggio per Alessandro",
        onProgress: expect.any(Function),
      }),
    );
    expect(notification.get()?.style).toBe("success");
    expect(revokeObjectUrlMock).toHaveBeenCalledWith("blob:preview-url");
    stopListening();
  });

  it("discards the preview without uploading", async () => {
    await mountRecorder();
    await startRecording();
    findButton("Ferma")?.click();
    await emitStopped();

    findButton("Elimina")?.click();
    await nextTick();

    expect(document.querySelector("video")).toBeNull();
    expect(uploadMocks.uploadScreenRecording).not.toHaveBeenCalled();
  });

  it("keeps the preview and shows the error when upload fails", async () => {
    uploadMocks.uploadScreenRecording.mockRejectedValue(
      new Error("Errore durante il caricamento del video. Riprova."),
    );

    await mountRecorder();
    await startRecording();
    findButton("Ferma")?.click();
    await emitStopped(createRecordingResult(5000));
    findButton("Salva")?.click();
    await vi.waitFor(() =>
      expect(document.body.textContent).toContain(
        "Errore durante il caricamento del video. Riprova.",
      ),
    );

    expect(document.querySelector("video")).not.toBeNull();
    expect(notification.get()?.style).toBe("error");
  });

  it("returns to idle when the screen picker is cancelled", async () => {
    fakeSession.start.mockResolvedValueOnce(false);

    await mountRecorder();
    await openSetup();
    findButton("Avvia registrazione")?.click();
    await vi.waitFor(() =>
      expect(fakeSession.start).toHaveBeenCalledTimes(1),
    );
    await nextTick();

    expect(notification.get()).toBeNull();
    expect(findButton("Allega registrazione")?.disabled).toBe(false);
  });

  it("shows an error state when starting fails", async () => {
    fakeSession.start.mockRejectedValueOnce(new Error("boom"));

    await mountRecorder();
    await openSetup();
    findButton("Avvia registrazione")?.click();
    await vi.waitFor(() =>
      expect(document.body.textContent).toContain(
        "Impossibile avviare la registrazione video",
      ),
    );
    expect(notification.get()?.style).toBe("error");

    findButton("Chiudi")?.click();
    await nextTick();
    expect(findButton("Allega registrazione")?.disabled).toBe(false);
  });

  it("shows an error state when the session reports an error", async () => {
    await mountRecorder();
    await startRecording();

    sessionOptions?.onError(new Error("encoding failed"));
    await vi.waitFor(() =>
      expect(document.body.textContent).toContain(
        "Errore durante la registrazione del video",
      ),
    );
    expect(notification.get()?.style).toBe("error");

    findButton("Chiudi")?.click();
    await nextTick();
    expect(findButton("Allega registrazione")?.disabled).toBe(false);
  });

  it("disposes the session on unmount", async () => {
    await mountRecorder();
    await startRecording();

    app?.unmount();
    app = null;

    expect(fakeSession.dispose).toHaveBeenCalledTimes(1);
  });
});
