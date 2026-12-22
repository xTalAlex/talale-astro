import { createHash, randomUUID } from "node:crypto";

import type { APIRoute } from "astro";

import { auth } from "@src/lib/auth";
import {
  countRecentScreenRecordingsByIp,
  createScreenRecording,
} from "@src/lib/database";
import { getVideoFileExtension } from "@src/lib/screenRecording/mimeTypes";
import {
  isScreenRecordingStorageConfigured,
  createSignedScreenRecordingUploadUrl,
} from "@src/lib/screenRecording/storage";
import {
  getScreenRecordingMetadataError,
  normalizeScreenRecordingTitle,
} from "@src/lib/screenRecording/validation";

export const prerender = false;

/** Maximum number of screen recordings created per IP in one hour. */
const RATE_LIMIT_MAX_PER_HOUR = 10;

/** Window used for the per-IP screen recording rate limit. */
const RATE_LIMIT_WINDOW_MS = 60 * 60 * 1000;

export const POST: APIRoute = async ({ request, clientAddress }) => {
  let status = 500;
  let data: { id: string; uploadUrl: string } | null = null;
  let error = "Failed to create screen recording upload";

  if (!isScreenRecordingStorageConfigured()) {
    error = "Screen recording storage is not configured";
  } else {
    const body = await request.json().catch(() => null);
    const validationError = getScreenRecordingMetadataError(body);

    if (validationError !== null) {
      status = 400;
      error = validationError;
    } else {
      const meta = body as {
        mimeType: string;
        durationMs: number;
        sizeBytes: number;
        title?: string | null;
      };
      const extension = getVideoFileExtension(meta.mimeType)!;
      const title = normalizeScreenRecordingTitle(meta.title);

      try {
        const session = await auth.api
          .getSession({ headers: request.headers })
          .catch(() => null);
        const userId = session?.user?.id ?? null;
        const ip = (clientAddress ?? "").trim() || "unknown";
        const secret =
          import.meta.env.BETTER_AUTH_SECRET ?? "screen-recording-rate-limit";
        const ipHash = createHash("sha256")
          .update(`${secret}:${ip}`)
          .digest("hex");
        const recentCount = await countRecentScreenRecordingsByIp(
          ipHash,
          new Date(Date.now() - RATE_LIMIT_WINDOW_MS),
        );

        if (recentCount >= RATE_LIMIT_MAX_PER_HOUR) {
          status = 429;
          error = "Too many screen recordings, try again later";
        } else {
          const id = randomUUID();
          const path = `screen-recordings/${id}/video.${extension}`;
          const uploadUrl = await createSignedScreenRecordingUploadUrl(path);

          await createScreenRecording({
            id,
            userId,
            path,
            title,
            mimeType: meta.mimeType,
            durationMs: Math.round(meta.durationMs),
            sizeBytes: Math.round(meta.sizeBytes),
            ipHash,
          });

          status = 201;
          error = "";
          data = { id, uploadUrl };
        }
      } catch (err) {
        console.error("Failed to create screen recording upload", err);
        status = 500;
        error = "Failed to create screen recording upload";
      }
    }
  }

  return new Response(JSON.stringify({ data, ...(error && { error }) }), {
    status,
    headers: { "Content-Type": "application/json" },
  });
};
