// @vitest-environment happy-dom
import { beforeEach, describe, expect, it, vi } from "vitest";

import { notificationNotifyMock } from "../notifications/mocks/notificationStore";

import { mountUseScreenRecorder } from "./fixtures/useScreenRecorder";
import {
  createRecorderControllerMock,
  setupRecorderControllerMock,
} from "./mocks/recorderController";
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

describe("useScreenRecorder", () => {
  let fakeController: ReturnType<typeof setupRecorderControllerMock>;

  beforeEach(() => {
    fakeController = setupRecorderControllerMock();
    setupUploadMock();
  });

  it("binds controller state and actions", async () => {
    const { app, recorder: state } = await mountUseScreenRecorder();

    expect(createRecorderControllerMock).toHaveBeenCalledWith(
      expect.objectContaining({ preview: true }),
    );
    expect(fakeController.controller.checkBrowserSupport).toHaveBeenCalled();
    expect(state.snapshot.value.recordingSupported).toBe(true);
    await state.loadMicrophones();
    expect(state.snapshot.value.microphones).toHaveLength(1);
    state.setSelectedMicrophoneId("mic-1");
    state.toggleMicrophoneMuted(true);
    expect(
      fakeController.controller.setSelectedMicrophoneId,
    ).toHaveBeenCalledWith("mic-1");
    expect(
      fakeController.controller.setMicrophoneMuted,
    ).toHaveBeenLastCalledWith(true);
    state.toggleMicrophoneMuted();
    expect(
      fakeController.controller.setMicrophoneMuted,
    ).toHaveBeenLastCalledWith(false);
    await expect(state.start()).resolves.toBe(true);
    expect(state.snapshot.value.status).toBe("recording");
    state.togglePause();
    expect(state.snapshot.value.status).toBe("paused");
    await state.stop();
    expect(state.snapshot.value.status).toBe("stopped");
    state.discard();
    expect(fakeController.controller.discard).toHaveBeenCalled();
    app.unmount();
    expect(fakeController.controller.dispose).toHaveBeenCalledTimes(1);
  });

  it("returns false when start is cancelled or fails", async () => {
    const { recorder: state } = await mountUseScreenRecorder();

    fakeController.controller.start.mockResolvedValueOnce(false);
    await expect(state.start()).resolves.toBe(false);
    fakeController.controller.start.mockRejectedValueOnce(new Error("denied"));
    fakeController.controller.loadMicrophones.mockRejectedValueOnce(
      new Error("denied"),
    );
    await expect(state.start()).resolves.toBe(false);
    await expect(state.loadMicrophones()).resolves.toBeUndefined();
    expect(state.snapshot.value.status).toBe("idle");
  });

  it("notifies recorder errors and ignores cancellations", async () => {
    await mountUseScreenRecorder();
    const { onError } = createRecorderControllerMock.mock.calls[0][0] as {
      onError: (error: { code: string; message: string }) => void;
    };

    fakeController.patch({ status: "error" });
    onError({ code: "permission-denied", message: "denied" });
    expect(notificationNotifyMock).toHaveBeenCalledWith(
      "Permesso schermo o microfono negato. Controlla le impostazioni del browser e riprova.",
      "Registrazione schermo",
      "error",
    );
    notificationNotifyMock.mockClear();
    onError({ code: "cancelled", message: "cancelled" });
    expect(notificationNotifyMock).not.toHaveBeenCalled();
  });

  it("notifies microphone errors as warnings", async () => {
    await mountUseScreenRecorder();
    const { onError } = createRecorderControllerMock.mock.calls[0][0] as {
      onError: (error: { code: string; message: string }) => void;
    };

    fakeController.patch({
      microphonesError: { code: "permission-denied", message: "denied" },
    });
    onError({ code: "permission-denied", message: "denied" });
    expect(notificationNotifyMock).toHaveBeenCalledWith(
      "Permesso microfono negato.",
      "Registrazione schermo",
      "warning",
    );
  });
});
