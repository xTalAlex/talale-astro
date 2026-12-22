import type { APIRoute } from "astro";

import {
  getScreenRecordingById,
  updateScreenRecordingStatus,
} from "@src/lib/database";
import { MAX_SCREEN_RECORDING_UPLOAD_BYTES } from "@src/lib/screenRecording/constants";
import { isAllowedScreenRecordingMimeType } from "@src/lib/screenRecording/mimeTypes";
import {
  deleteScreenRecordingObject,
  getPublicScreenRecordingUrl,
  getUploadedScreenRecordingInfo,
  isScreenRecordingStorageConfigured,
} from "@src/lib/screenRecording/storage";

export const prerender = false;

/** Splits a storage path into its folder prefix and file name. */
function splitStoragePath(path: string): { prefix: string; fileName: string } {
  const segments = path.split("/");
  const fileName = segments.pop() ?? "";
  return { prefix: segments.join("/"), fileName };
}

export const POST: APIRoute = async ({ params }) => {
  const id = params.id ?? "";
  let status = 500;
  let data: { url: string } | null = null;
  let error = "Failed to complete screen recording upload";

  if (!id) {
    status = 400;
    error = "Missing screen recording id";
  } else if (!isScreenRecordingStorageConfigured()) {
    error = "Screen recording storage is not configured";
  } else {
    try {
      const record = await getScreenRecordingById(id);

      if (!record) {
        status = 404;
        error = "Screen recording not found";
      } else if (record.status === "ready") {
        status = 200;
        error = "";
        data = { url: getPublicScreenRecordingUrl(record.path) };
      } else if (record.status === "rejected") {
        status = 400;
        error = "Screen recording was rejected";
      } else {
        const { prefix, fileName } = splitStoragePath(record.path);
        const objectInfo = await getUploadedScreenRecordingInfo(
          prefix,
          fileName,
        );

        if (objectInfo === null) {
          status = 409;
          error = "Uploaded screen recording not found";
        } else if (
          objectInfo.sizeBytes <= 0 ||
          objectInfo.sizeBytes > MAX_SCREEN_RECORDING_UPLOAD_BYTES ||
          !isAllowedScreenRecordingMimeType(objectInfo.mimeType)
        ) {
          await deleteScreenRecordingObject(record.path).catch((err) => {
            console.error("Failed to delete rejected screen recording", err);
          });
          await updateScreenRecordingStatus(id, { status: "rejected" });
          status = 400;
          error = "Invalid uploaded screen recording";
        } else {
          await updateScreenRecordingStatus(id, {
            status: "ready",
            sizeBytes: Math.round(objectInfo.sizeBytes),
          });
          status = 200;
          error = "";
          data = { url: getPublicScreenRecordingUrl(record.path) };
        }
      }
    } catch (err) {
      console.error("Failed to complete screen recording upload", err);
      status = 500;
      error = "Failed to complete screen recording upload";
    }
  }

  return new Response(JSON.stringify({ data, ...(error && { error }) }), {
    status,
    headers: { "Content-Type": "application/json" },
  });
};
