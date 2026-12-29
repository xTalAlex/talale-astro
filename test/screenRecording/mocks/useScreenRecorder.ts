import { vi } from "vitest";
import { reactive, ref } from "vue";

import { createRecorderSnapshot } from "../fixtures/recorder";

export const useScreenRecorderMock = vi.fn();

export const useScreenRecorderModule = {
  useScreenRecorder: useScreenRecorderMock,
};

export function setupScreenRecorderHookMock() {
  const snapshot = ref<Record<string, unknown>>(
    createRecorderSnapshot({ recordingSupported: true }),
  );
  const upload = reactive({ uploading: false, percent: 0, error: "", url: "" });
  const uploadPreview = vi.fn(async () => false);
  const actions = {
    loadMicrophones: vi.fn(),
    start: vi.fn(async () => true),
    stop: vi.fn(),
    togglePause: vi.fn(),
    setSelectedMicrophoneId: vi.fn(),
    toggleMicrophoneMuted: vi.fn(),
    discard: vi.fn(),
  };

  useScreenRecorderMock.mockReset().mockReturnValue({
    snapshot,
    upload,
    uploadPreview,
    ...actions,
  });

  return { snapshot, upload, uploadPreview, actions };
}
