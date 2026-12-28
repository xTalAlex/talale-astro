import type {
  RecorderControllerStatus,
  RecorderError,
} from "@talale/screen-recorder";

import { notify } from "@src/lib/notificationStore";

/** Maps API/storage HTTP failures to user-facing Italian messages. */
export function getScreenRecordingUploadErrorMessage(status?: number): string {
  let message = "Errore durante il caricamento del video.";

  if (status === 429) {
    message = "Hai raggiunto il limite temporaneo di registrazioni.";
  } else if (status === 400) {
    message = "Dati della registrazione non validi.";
  } else if (status === 404 || status === 409) {
    message = "Caricamento non trovato. Prova a salvare di nuovo.";
  } else if (status !== undefined && status >= 500) {
    message = "Servizio video temporaneamente non disponibile.";
  }

  return message;
}

/** Maps recorder controller errors to user-facing Italian messages. */
export function getRecorderErrorMessage(error: RecorderError | null): string {
  let message = "Errore durante la registrazione. Riprova.";

  if (error !== null) {
    if (error.code === "unsupported") {
      message =
        "La registrazione dello schermo non è supportata in questo browser.";
    } else if (error.code === "permission-denied") {
      message =
        "Permesso schermo o microfono negato. Controlla le impostazioni del browser e riprova.";
    } else if (error.code === "cancelled") {
      message = "Operazione annullata.";
    }
  }

  return message;
}

/** Maps microphone enumeration errors to user-facing Italian messages. */
export function getMicrophoneErrorMessage(error: RecorderError | null): string {
  let message = "Microfono non disponibile.";

  if (error !== null && error.code === "permission-denied") {
    message = "Permesso microfono negato.";
  }

  return message;
}

/** Shows the appropriate notification for a recorder controller error. */
export function notifyControllerError(
  error: RecorderError,
  status: RecorderControllerStatus,
) {
  if (error.code !== "cancelled") {
    const isRecorderError = status === "error";
    notify(
      isRecorderError
        ? getRecorderErrorMessage(error)
        : getMicrophoneErrorMessage(error),
      "Registrazione schermo",
      isRecorderError ? "error" : "warning",
    );
  }
}
