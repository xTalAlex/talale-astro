import { createRecorderController } from "@talale/screen-recorder";
import { onBeforeUnmount, onMounted, reactive, shallowRef } from "vue";

import { emitAppEvent } from "@src/lib/appEvents";
import { notify } from "@src/lib/notificationStore";
import { notifyControllerError } from "@src/lib/screenRecording/errors";
import { MAX_SCREEN_RECORDING_DURATION_MS } from "@src/lib/screenRecording/metadata";
import {
  createUploadScreenRecordingState,
  resetUploadScreenRecordingState,
  uploadScreenRecording,
} from "@src/lib/screenRecording/upload";
import type { UploadScreenRecordingState } from "@src/lib/screenRecording/upload";

/** Vue adapter around the package recorder controller and app upload flow. */
export function useScreenRecorder(defaultMicrophoneLabelPrefix?: string) {
  const controller = createRecorderController({
    audioOutputStereo: false,
    maxDurationMs: MAX_SCREEN_RECORDING_DURATION_MS,
    defaultMicrophoneLabelPrefix,
    preview: true,
    onError: (error) =>
      notifyControllerError(error, controller.getSnapshot().status),
  });
  const snapshot = shallowRef(controller.getSnapshot());
  const upload = reactive<UploadScreenRecordingState>(
    createUploadScreenRecordingState(),
  );
  let unsubscribe = () => {};

  async function uploadPreview(title: string): Promise<boolean> {
    const result = snapshot.value.result;
    let uploaded = false;
    if (result !== null && !upload.uploading) {
      upload.uploading = true;
      resetUploadScreenRecordingState(upload);
      const preventUnload = (event: BeforeUnloadEvent) => {
        event.preventDefault();
      };
      window.addEventListener("beforeunload", preventUnload);
      try {
        const url = await uploadScreenRecording({
          blob: result.blob,
          mimeType: result.mimeType,
          durationMs: result.durationMs,
          title,
          onProgress: (percent) => {
            upload.percent = percent;
          },
        });
        resetUploadScreenRecordingState(upload);
        upload.url = url;
        emitAppEvent("videoRecorded", { shareUrl: url });
        uploaded = true;
      } catch (error) {
        upload.error = error instanceof Error ? error.message : "";
        if (upload.error !== "") {
          notify(upload.error, "Registrazione schermo", "error");
        }
      } finally {
        window.removeEventListener("beforeunload", preventUnload);
        upload.uploading = false;
      }
    }
    return uploaded;
  }

  function discard() {
    controller.discard();
    resetUploadScreenRecordingState(upload);
  }

  onMounted(() => {
    unsubscribe = controller.subscribe(() => {
      snapshot.value = controller.getSnapshot();
    });
    controller.checkBrowserSupport();
  });

  onBeforeUnmount(() => {
    unsubscribe();
    controller.dispose();
  });

  return {
    snapshot,
    upload,
    uploadPreview,
    loadMicrophones: () => controller.loadMicrophones().catch(() => undefined),
    start: () => controller.start().catch(() => false),
    toggleMicrophoneMuted: (muted?: boolean) =>
      controller.setMicrophoneMuted(muted ?? !snapshot.value.microphoneMuted),
    stop: controller.stop,
    togglePause: controller.togglePause,
    setSelectedMicrophoneId: controller.setSelectedMicrophoneId,
    discard,
  };
}
