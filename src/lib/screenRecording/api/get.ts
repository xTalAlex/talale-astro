import { getScreenRecordingById } from "@src/lib/database";

import {
  getPublicScreenRecordingUrl,
  isScreenRecordingStorageConfigured,
} from "../storage";

interface PublicScreenRecording {
  id: string;
  title: string;
  url: string;
}

/** Loads a ready screen recording by id with its public URL. */
export async function getScreenRecordingForRequest(id: string) {
  let status = 404;
  let data: { recording: PublicScreenRecording } | null = null;
  let error = "Screen recording not found";

  if (id && isScreenRecordingStorageConfigured()) {
    try {
      const record = await getScreenRecordingById(id);

      if (record && record.status === "ready") {
        data = {
          recording: {
            id: record.id,
            title: record.title ?? "Registrazione schermo",
            url: getPublicScreenRecordingUrl(record.path),
          },
        };
        status = 200;
        error = "";
      }
    } catch (err) {
      console.error("Failed to load screen recording", err);
      status = 500;
      error = "Failed to load screen recording";
    }
  }

  return { status, data, error };
}
