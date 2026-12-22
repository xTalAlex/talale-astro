import { ref } from "vue";

import { emitAppEvent } from "@src/lib/appEvents";
import { notify } from "@src/lib/notificationStore";
import { uploadScreenRecording } from "@src/lib/screenRecording/upload";

/** Data required to upload a recorded screen video. */
export interface UploadableRecording {
  blob: Blob;
  mimeType: string;
  durationMs: number;
  title: string;
}

/** Handles upload progress, errors and completion events. */
export function useRecorderUpload() {
  const uploadPercent = ref(0);
  const uploadError = ref("");

  function preventUnload(event: BeforeUnloadEvent): void {
    event.preventDefault();
    event.returnValue = "";
  }

  async function upload(recording: UploadableRecording): Promise<boolean> {
    let success = false;
    uploadPercent.value = 0;
    uploadError.value = "";
    window.addEventListener("beforeunload", preventUnload);
    try {
      const url = await uploadScreenRecording({
        blob: recording.blob,
        mimeType: recording.mimeType,
        durationMs: recording.durationMs,
        title: recording.title,
        onProgress: (percent) => {
          uploadPercent.value = percent;
        },
      });
      emitAppEvent("videoRecorded", { shareUrl: url });
      notify("Video allegato al messaggio", null, "success");
      success = true;
    } catch (error) {
      uploadError.value =
        error instanceof Error
          ? error.message
          : "Errore durante il caricamento del video. Riprova.";
      notify(uploadError.value, null, "error");
    } finally {
      window.removeEventListener("beforeunload", preventUnload);
    }
    return success;
  }

  return { uploadPercent, uploadError, upload };
}
