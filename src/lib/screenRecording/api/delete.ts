import { getSessionUser } from "@src/lib/auth";
import {
  deleteScreenRecording,
  getScreenRecordingById,
} from "@src/lib/database";
import { isAdminUser } from "@src/lib/roles";

import {
  deleteScreenRecordingObject,
  isScreenRecordingStorageConfigured,
} from "../storage";

/** Deletes a recording and its stored object when the requester owns it or is an admin. */
export async function deleteScreenRecordingForRequest(
  id: string,
  request: Request,
) {
  let status = 500;
  let data: { id: string } | null = null;
  let error = "Failed to delete screen recording";
  const user = await getSessionUser(request);

  if (!id) {
    status = 400;
    error = "Missing screen recording id";
  } else if (!user) {
    status = 403;
    error = "Unauthorized";
  } else if (!isScreenRecordingStorageConfigured()) {
    error = "Screen recording storage is not configured";
  } else {
    try {
      const record = await getScreenRecordingById(id);

      if (!record) {
        status = 404;
        error = "Screen recording not found";
      } else if (record.userId !== user.id && !isAdminUser(user)) {
        status = 403;
        error = "Forbidden";
      } else {
        await deleteScreenRecordingObject(record.path);
        await deleteScreenRecording(id);
        data = { id };
        status = 200;
        error = "";
      }
    } catch (err) {
      console.error("Failed to delete screen recording", err);
    }
  }

  return { status, data, error };
}
