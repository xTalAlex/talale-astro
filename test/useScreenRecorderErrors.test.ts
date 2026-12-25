// @vitest-environment happy-dom
import { beforeEach, describe, expect, it, vi } from "vitest";
import { defineComponent, nextTick } from "vue";

import { useScreenRecorder } from "@src/lib/screenRecording/useScreenRecorder";

import { cleanupAfterEach, mountVueComponent } from "./helpers";

const controllerMocks = vi.hoisted(() => ({
  createRecorderController: vi.fn(),
}));
const notificationMocks = vi.hoisted(() => ({ notify: vi.fn() }));
vi.mock("@talale/screen-recorder", () => controllerMocks);
vi.mock("@src/lib/notificationStore", () => notificationMocks);
cleanupAfterEach();

const Harness = defineComponent({
  setup() {
    useScreenRecorder();
    return () => null;
  },
});

describe("useScreenRecorder error feedback", () => {
  let snapshot: Record<string, unknown>;
  let fakeController: Record<string, ReturnType<typeof vi.fn>>;

  beforeEach(() => {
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
      subscribe: vi.fn(() => vi.fn()),
      checkBrowserSupport: vi.fn(),
      dispose: vi.fn(),
    };
    controllerMocks.createRecorderController.mockReturnValue(fakeController);
  });

  it("notifies recorder errors and ignores cancellations", async () => {
    await mountVueComponent(Harness);
    await nextTick();
    const { onError } =
      controllerMocks.createRecorderController.mock.calls[0][0];
    snapshot = { ...snapshot, status: "error" };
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
    await mountVueComponent(Harness);
    await nextTick();
    const { onError } =
      controllerMocks.createRecorderController.mock.calls[0][0];
    snapshot = {
      ...snapshot,
      microphonesError: { code: "permission-denied", message: "denied" },
    };
    onError({ code: "permission-denied", message: "denied" });
    expect(notificationMocks.notify).toHaveBeenCalledWith(
      "Permesso microfono negato.",
      "Registrazione schermo",
      "warning",
    );
  });
});
