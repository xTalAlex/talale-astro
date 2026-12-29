import { createHash, randomUUID } from "node:crypto";

import { getSecret } from "astro:env/server";

import { auth } from "@src/lib/auth";
import {
  countRecentScreenRecordingsByIp,
  createScreenRecording,
} from "@src/lib/database";

import {
  getVideoFileExtension,
  isAllowedScreenRecordingMimeType,
  MAX_SCREEN_RECORDING_DURATION_MS,
  MAX_SCREEN_RECORDING_TITLE_LENGTH,
  MAX_SCREEN_RECORDING_UPLOAD_BYTES,
  normalizeScreenRecordingTitle,
  type ScreenRecordingMeta,
} from "../metadata";
import {
  createSignedScreenRecordingUploadUrl,
  isScreenRecordingStorageConfigured,
} from "../storage";

/** Maximum number of screen recordings created per IP in one hour. */
const RATE_LIMIT_MAX_PER_HOUR = 10;

/** Window used for the per-IP screen recording rate limit. */
const RATE_LIMIT_WINDOW_MS = 60 * 60 * 1000;

/** Validates recording metadata before creating an upload URL. */
export function getScreenRecordingMetadataError(value: unknown): string | null {
  let error: string | null = null;

  if (!value || typeof value !== "object") {
    error = "Invalid request body";
  } else {
    const meta = value as Partial<ScreenRecordingMeta>;

    if (
      typeof meta.mimeType !== "string" ||
      !isAllowedScreenRecordingMimeType(meta.mimeType)
    ) {
      error = "Unsupported video format";
    } else if (
      typeof meta.durationMs !== "number" ||
      !Number.isFinite(meta.durationMs) ||
      meta.durationMs <= 0 ||
      meta.durationMs > MAX_SCREEN_RECORDING_DURATION_MS
    ) {
      error = "Invalid recording duration";
    } else if (
      typeof meta.sizeBytes !== "number" ||
      !Number.isFinite(meta.sizeBytes) ||
      meta.sizeBytes <= 0 ||
      meta.sizeBytes > MAX_SCREEN_RECORDING_UPLOAD_BYTES
    ) {
      error = "Invalid recording size";
    } else if (
      meta.title !== undefined &&
      meta.title !== null &&
      (typeof meta.title !== "string" ||
        meta.title.trim().length > MAX_SCREEN_RECORDING_TITLE_LENGTH)
    ) {
      error = "Invalid recording title";
    }
  }

  return error;
}

/** Creates a pending recording and returns its signed upload URL. */
export async function createScreenRecordingForRequest(
  request: Request,
  clientAddress: string | undefined,
) {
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
          getSecret("BETTER_AUTH_SECRET") ?? "screen-recording-rate-limit";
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

  return { status, data, error };
}
