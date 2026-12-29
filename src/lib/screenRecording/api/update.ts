import { getSessionUser } from "@src/lib/auth";
import {
  getScreenRecordingById,
  getUserById,
  updateScreenRecording,
} from "@src/lib/database";
import { isAdminUser } from "@src/lib/roles";

import { MAX_SCREEN_RECORDING_TITLE_LENGTH } from "../metadata";

/** Validates and normalizes the editable fields of a screen recording. */
export async function parseScreenRecordingUpdates(
  body: Record<string, unknown>,
  isAdmin: boolean,
) {
  const updates: { title?: string; userId?: string | null } = {};
  let error: string | null = null;

  if ("title" in body) {
    const title = typeof body.title === "string" ? body.title.trim() : "";
    error =
      title.length === 0 || title.length > MAX_SCREEN_RECORDING_TITLE_LENGTH
        ? "Invalid recording title"
        : null;

    if (error === null) {
      updates.title = title;
    }
  }

  if (error === null && "userId" in body) {
    if (!isAdmin) {
      error = "Forbidden";
    } else if (body.userId === null) {
      updates.userId = null;
    } else if (typeof body.userId !== "string" || body.userId.trim() === "") {
      error = "Invalid user id";
    } else {
      const target = await getUserById(body.userId);

      if (target) {
        updates.userId = target.id;
      } else {
        error = "User not found";
      }
    }
  }

  return { updates, error };
}

/** Updates the editable fields of a recording when the requester owns it or is an admin. */
export async function updateScreenRecordingForRequest(
  id: string,
  request: Request,
) {
  let status = 500;
  let data: { id: string; title: string | null; userId: string | null } | null =
    null;
  let error = "Failed to update screen recording";
  const user = await getSessionUser(request);

  if (!id) {
    status = 400;
    error = "Missing screen recording id";
  } else if (!user) {
    status = 403;
    error = "Unauthorized";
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
        const rawBody = await request.json().catch(() => null);

        if (!rawBody || typeof rawBody !== "object") {
          status = 400;
          error = "Invalid request body";
        } else {
          const { updates, error: validationError } =
            await parseScreenRecordingUpdates(
              rawBody as Record<string, unknown>,
              isAdminUser(user),
            );

          if (validationError !== null) {
            status = validationError === "Forbidden" ? 403 : 400;
            error = validationError;
          } else if (Object.keys(updates).length === 0) {
            status = 400;
            error = "No fields to update";
          } else {
            const updated = await updateScreenRecording(id, updates);
            data = {
              id: updated.id,
              title: updated.title,
              userId: updated.userId,
            };
            status = 200;
            error = "";
          }
        }
      }
    } catch (err) {
      console.error("Failed to update screen recording", err);
    }
  }

  return { status, data, error };
}
