import { getScreenRecordingById } from "@src/lib/database";

import {
  getPublicScreenRecordingUrl,
  isScreenRecordingStorageConfigured,
} from "../storage";

interface PublicScreenRecording {
  id: string;
  title: string;
  mimeType: string;
  sizeBytes: number;
  durationMs: number;
  createdAt: string;
  url: string;
  owner: { id: string; name: string | null; image: string | null } | null;
}

/** Loads a ready screen recording by id with its public data. */
export async function getScreenRecordingForRequest(
  id: string,
  request: Request,
) {
  let status = 404;
  let data: { recording: PublicScreenRecording } | null = null;
  let error = "Screen recording not found";

  if (id && isScreenRecordingStorageConfigured()) {
    try {
      const record = await getScreenRecordingById(id, { includeUser: true });

      if (record && record.status === "ready") {
        data = {
          recording: {
            id: record.id,
            title: record.title ?? "Registrazione schermo",
            url: getPublicScreenRecordingUrl(record.path),
            createdAt: record.createdAt.toISOString(),
            durationMs: record.durationMs,
            sizeBytes: record.sizeBytes,
            mimeType: record.mimeType,
            owner: record.user
              ? {
                  id: record.user.id,
                  name: record.user.name,
                  image: record.user.image,
                }
              : null,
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
