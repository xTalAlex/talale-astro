import {
  createRecorderSession,
  isRecordingSupported,
} from "@talale/screen-recorder";
import { onBeforeUnmount, onMounted, ref } from "vue";

import { notify } from "@src/lib/notificationStore";
import {
  MAX_SCREEN_RECORDING_DURATION_MS,
  SCREEN_RECORDING_SIZE_BUDGET_BYTES,
} from "@src/lib/screenRecording/constants";
import { useRecorderMicrophone } from "@src/lib/screenRecording/useRecorderMicrophone";
import { useRecorderPause } from "@src/lib/screenRecording/useRecorderPause";
import { useRecorderUpload } from "@src/lib/screenRecording/useRecorderUpload";

/** Composable with the screen recorder state and actions. */
export function useScreenRecorder() {
  const status = ref("idle");
  const supported = ref(true);
  const elapsedMs = ref(0);
  const previewUrl = ref("");
  const errorMessage = ref("");
  const title = ref("");
  let recordingBlob: Blob | null = null;
  let recordingMime = "";
  let recordedDurationMs = 0;

  function resetPreview(): void {
    if (previewUrl.value) URL.revokeObjectURL(previewUrl.value);
    previewUrl.value = "";
    isPaused.value = false;
    recordingBlob = null;
    recordingMime = "";
    recordedDurationMs = 0;
    errorMessage.value = "";
    title.value = "";
  }

  function reportRecordingError(error: unknown): void {
    console.error("Screen recording failed", error);
    isPaused.value = false;
    errorMessage.value = "Errore durante la registrazione del video";
    status.value = "error";
    notify(errorMessage.value, null, "error");
  }

  const session = createRecorderSession({
    maxDurationMs: MAX_SCREEN_RECORDING_DURATION_MS,
    sizeBudgetBytes: SCREEN_RECORDING_SIZE_BUDGET_BYTES,
    onElapsed: (ms) => {
      elapsedMs.value = ms;
    },
    onStopped: (result) => {
      resetPreview();
      recordingBlob = result.blob;
      recordingMime = result.mimeType;
      recordedDurationMs = result.durationMs;
      elapsedMs.value = result.durationMs;
      title.value = "Video messaggio";
      previewUrl.value = URL.createObjectURL(result.blob);
      status.value = "preview";
    },
    onError: reportRecordingError,
  });
  const {
    microphones,
    selectedMicrophoneId,
    microphoneMuted,
    loadMicrophones,
    toggleMicrophoneMuted,
  } = useRecorderMicrophone(session);
  const { isPaused, togglePause } = useRecorderPause(session);
  const { uploadPercent, uploadError, upload } = useRecorderUpload();

  function reset(): void {
    resetPreview();
    elapsedMs.value = 0;
    uploadPercent.value = 0;
    status.value = "idle";
  }

  async function openSetup(): Promise<void> {
    if (status.value === "idle") {
      resetPreview();
      status.value = "setup";
      await loadMicrophones();
    }
  }

  async function beginRecording(): Promise<void> {
    if (status.value === "setup") {
      status.value = "requesting";
      try {
        status.value = (await session.start({
          microphoneDeviceId: selectedMicrophoneId.value || undefined,
          microphoneMuted: microphoneMuted.value,
        }))
          ? "recording"
          : "idle";
      } catch (error) {
        console.error("Recording start failed", error);
        errorMessage.value = "Impossibile avviare la registrazione video";
        status.value = "error";
        notify(errorMessage.value, null, "error");
      }
    }
  }

  async function stopRecording(): Promise<void> {
    await session.stop();
  }

  async function uploadPreview(): Promise<void> {
    if (recordingBlob !== null && status.value === "preview") {
      status.value = "uploading";
      errorMessage.value = "";
      const success = await upload({
        blob: recordingBlob,
        mimeType: recordingMime,
        durationMs: recordedDurationMs,
        title: title.value,
      });
      if (success) {
        reset();
      } else {
        errorMessage.value = uploadError.value;
        status.value = "preview";
      }
    }
  }

  onMounted(() => (supported.value = isRecordingSupported()));
  onBeforeUnmount(() => {
    session.dispose();
    resetPreview();
  });

  return {
    status,
    supported,
    elapsedMs,
    uploadPercent,
    previewUrl,
    errorMessage,
    title,
    microphones,
    selectedMicrophoneId,
    microphoneMuted,
    isPaused,
    openSetup,
    beginRecording,
    stopRecording,
    toggleMicrophoneMuted,
    togglePause,
    uploadPreview,
    reset,
  };
}
