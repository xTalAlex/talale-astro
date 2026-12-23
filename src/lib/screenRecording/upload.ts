export interface UploadScreenRecordingOptions {
  blob: Blob;
  mimeType: string;
  durationMs: number;
  title?: string;
  onProgress?: (percent: number) => void;
}

/** Maps API/storage HTTP failures to user-facing Italian messages. */
export function getScreenRecordingUploadErrorMessage(status?: number): string {
  let message = "Errore durante il caricamento del video. Riprova.";

  if (status === 429) {
    message = "Hai raggiunto il limite di registrazioni. Riprova più tardi.";
  } else if (status === 400) {
    message = "Il video non è valido. Prova a registrarlo di nuovo.";
  } else if (status === 404 || status === 409) {
    message = "Caricamento non trovato. Prova a salvare di nuovo.";
  } else if (status !== undefined && status >= 500) {
    message =
      "Servizio video temporaneamente non disponibile. Riprova più tardi.";
  }

  return message;
}

/** Uploads a blob to a signed URL, returning whether the PUT succeeded. */
function putScreenRecordingBlob(
  uploadUrl: string,
  blob: Blob,
  mimeType: string,
  onProgress?: (percent: number) => void,
): Promise<boolean> {
  return new Promise((resolve) => {
    const xhr = new XMLHttpRequest();
    xhr.open("PUT", uploadUrl);
    xhr.setRequestHeader("Content-Type", mimeType);
    xhr.setRequestHeader("x-upsert", "false");
    xhr.upload.onprogress = (event) => {
      if (event.lengthComputable && event.total > 0) {
        onProgress?.(
          Math.min(100, Math.round((event.loaded / event.total) * 100)),
        );
      }
    };
    xhr.onload = () => resolve(xhr.status >= 200 && xhr.status < 300);
    xhr.onerror = () => resolve(false);
    xhr.onabort = () => resolve(false);
    xhr.send(blob);
  });
}

/** Creates the upload, PUTs the blob to Supabase and completes the recording. */
export async function uploadScreenRecording({
  blob,
  mimeType,
  durationMs,
  title,
  onProgress,
}: UploadScreenRecordingOptions): Promise<string> {
  let resultUrl: string | null = null;
  let errorMessage: string | null = null;

  onProgress?.(0);

  const createResponse = await fetch("/api/screen-recordings", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      mimeType,
      durationMs,
      sizeBytes: blob.size,
      ...(title?.trim() ? { title: title.trim() } : {}),
    }),
  }).catch(() => null);

  if (createResponse === null) {
    errorMessage = getScreenRecordingUploadErrorMessage();
  } else {
    const createPayload = (await createResponse.json().catch(() => ({}))) as {
      data?: { id?: string; uploadUrl?: string } | null;
    };

    if (
      !createResponse.ok ||
      !createPayload.data?.id ||
      !createPayload.data.uploadUrl
    ) {
      errorMessage = getScreenRecordingUploadErrorMessage(
        createResponse.status,
      );
    } else {
      const { id, uploadUrl } = createPayload.data;
      const uploaded = await putScreenRecordingBlob(
        uploadUrl,
        blob,
        mimeType,
        onProgress,
      );

      if (!uploaded) {
        errorMessage = getScreenRecordingUploadErrorMessage();
      } else {
        onProgress?.(100);
        const completeResponse = await fetch(
          `/api/screen-recordings/${encodeURIComponent(id)}/complete`,
          { method: "POST" },
        ).catch(() => null);

        if (completeResponse === null) {
          errorMessage = getScreenRecordingUploadErrorMessage();
        } else {
          const completePayload = (await completeResponse
            .json()
            .catch(() => ({}))) as {
            data?: { url?: string } | null;
          };

          if (!completeResponse.ok || !completePayload.data?.url) {
            errorMessage = getScreenRecordingUploadErrorMessage(
              completeResponse.status,
            );
          } else {
            resultUrl = completePayload.data.url;
          }
        }
      }
    }
  }

  if (errorMessage !== null || resultUrl === null) {
    throw new Error(errorMessage ?? getScreenRecordingUploadErrorMessage());
  }

  return resultUrl;
}
