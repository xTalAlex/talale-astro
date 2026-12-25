import { createRecorderController } from "@talale/screen-recorder";
import type { RecorderError } from "@talale/screen-recorder";
import { onBeforeUnmount, onMounted, ref, shallowRef } from "vue";

import { emitAppEvent } from "@src/lib/appEvents";
import { notify } from "@src/lib/notificationStore";
import {
  getMicrophoneErrorMessage,
  getRecorderErrorMessage,
} from "@src/lib/screenRecording/errors";
import { MAX_SCREEN_RECORDING_DURATION_MS } from "@src/lib/screenRecording/metadata";
import { uploadScreenRecording } from "@src/lib/screenRecording/upload";

/** Vue adapter around the package recorder controller and app upload flow. */
export function useScreenRecorder(defaultMicrophoneLabelPrefix?: string) {
  const controller = createRecorderController({
    maxDurationMs: MAX_SCREEN_RECORDING_DURATION_MS,
    defaultMicrophoneLabelPrefix,
    preview: true,
    onError: handleRecorderError,
  });
  const snapshot = shallowRef(controller.getSnapshot());

  function handleRecorderError(error: RecorderError) {
    const status = controller.getSnapshot().status;
    if (error.code !== "cancelled") {
      if (status === "error") {
        notify(
          getRecorderErrorMessage(error),
          "Registrazione schermo",
          "error",
        );
      } else {
        notify(
          getMicrophoneErrorMessage(error),
          "Registrazione schermo",
          "warning",
        );
      }
    }
  }
  const uploading = ref(false);
  const uploadPercent = ref(0);
  const uploadError = ref("");
  let unsubscribe = () => {};

  async function uploadPreview(title: string): Promise<boolean> {
    const result = snapshot.value.result;
    let uploaded = false;
    if (result !== null && !uploading.value) {
      uploading.value = true;
      uploadError.value = "";
      uploadPercent.value = 0;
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
            uploadPercent.value = percent;
          },
        });
        emitAppEvent("videoRecorded", { shareUrl: url });
        controller.discard();
        uploadPercent.value = 0;
        uploadError.value = "";
        uploaded = true;
      } catch (error) {
        uploadError.value = error instanceof Error ? error.message : "";
        if (uploadError.value !== "") {
          notify(uploadError.value, "Registrazione schermo", "error");
        }
      } finally {
        window.removeEventListener("beforeunload", preventUnload);
        uploading.value = false;
      }
    }
    return uploaded;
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
    uploading,
    uploadPercent,
    uploadError,
    uploadPreview,
    loadMicrophones: async () => {
      try {
        await controller.loadMicrophones();
      } catch {
        // Exposed through snapshot.microphonesError.
      }
    },
    start: async () => {
      let started = false;
      try {
        started = await controller.start();
      } catch {
        // Exposed through snapshot.error.
      }
      return started;
    },
    stop: controller.stop,
    togglePause: controller.togglePause,
    toggleMicrophoneMuted: () => {
      controller.setMicrophoneMuted(!snapshot.value.microphoneMuted);
    },
    setSelectedMicrophoneId: controller.setSelectedMicrophoneId,
    setMicrophoneMuted: controller.setMicrophoneMuted,
    discard: () => {
      controller.discard();
      uploadPercent.value = 0;
      uploadError.value = "";
    },
  };
}
