import { vi } from "vitest";

import { createRecorderSnapshot, recordingResult } from "../fixtures/recorder";

export const createRecorderControllerMock = vi.fn();

export const recorderControllerModule = {
  createRecorderController: createRecorderControllerMock,
};

export function createFakeRecorderController() {
  let snapshot: Record<string, unknown> = createRecorderSnapshot();
  let listener: (() => void) | null = null;

  const patch = (value: Record<string, unknown>) => {
    snapshot = { ...snapshot, ...value };
    listener?.();
  };

  const controller = {
    getSnapshot: vi.fn(() => snapshot),
    subscribe: vi.fn((callback: () => void) => {
      listener = callback;
      return vi.fn();
    }),
    checkBrowserSupport: vi.fn(() => patch({ recordingSupported: true })),
    loadMicrophones: vi.fn(async () =>
      patch({ microphones: [{ deviceId: "mic-1", label: "USB Mic" }] }),
    ),
    setSelectedMicrophoneId: vi.fn((id: string) =>
      patch({ selectedMicrophoneId: id }),
    ),
    setMicrophoneMuted: vi.fn((muted: boolean) =>
      patch({ microphoneMuted: muted }),
    ),
    start: vi.fn(async () => {
      patch({ status: "recording" });
      return true;
    }),
    stop: vi.fn(async () =>
      patch({
        status: "stopped",
        result: recordingResult,
        previewUrl: "blob:preview",
      }),
    ),
    togglePause: vi.fn(() => patch({ status: "paused" })),
    discard: vi.fn(() =>
      patch({ status: "idle", result: null, previewUrl: null }),
    ),
    dispose: vi.fn(),
  };

  return { controller, patch };
}

export function setupRecorderControllerMock() {
  const { controller, patch } = createFakeRecorderController();
  createRecorderControllerMock.mockReset().mockReturnValue(controller);
  return { controller, patch };
}
