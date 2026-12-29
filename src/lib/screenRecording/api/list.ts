import { getSessionUser } from "@src/lib/auth";
import { listScreenRecordings, listUsers } from "@src/lib/database";
import { isAdminUser } from "@src/lib/roles";

import {
  getPublicScreenRecordingUrl,
  isScreenRecordingStorageConfigured,
} from "../storage";

/**
 * Lists the screen recordings visible to the requester.
 * Regular users see only their own uploads; admins see every recording
 * together with the user directory used to assign them.
 */
export async function listScreenRecordingsForRequest(request: Request) {
  let status = 500;
  let error = "Failed to fetch screen recordings";
  let data: { recordings: unknown[]; users?: unknown[] } | null = null;

  if (!isScreenRecordingStorageConfigured()) {
    error = "Screen recording storage is not configured";
  } else {
    try {
      const user = await getSessionUser(request);

      if (!user) {
        status = 403;
        error = "Unauthorized";
      } else {
        const isAdmin = isAdminUser(user);
        const records = await listScreenRecordings({
          userId: user.id,
          includeAll: isAdmin,
        });
        const recordings = records.map(
          ({ path, ipHash, updatedAt, ...rest }) => ({
            ...rest,
            createdAt: rest.createdAt.toISOString(),
            url: getPublicScreenRecordingUrl(path),
          }),
        );

        data = isAdmin
          ? { recordings, users: await listUsers() }
          : { recordings };
        status = 200;
        error = "";
      }
    } catch (err) {
      console.error("Failed to fetch screen recordings", err);
    }
  }

  return { status, data, error };
}
