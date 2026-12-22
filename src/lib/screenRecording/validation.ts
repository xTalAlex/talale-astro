import {
  MAX_SCREEN_RECORDING_DURATION_MS,
  MAX_SCREEN_RECORDING_TITLE_LENGTH,
  MAX_SCREEN_RECORDING_UPLOAD_BYTES,
} from "./constants";
import { isAllowedScreenRecordingMimeType } from "./mimeTypes";

/** Metadata submitted by the browser before uploading a screen recording. */
export interface ScreenRecordingMeta {
  mimeType: string;
  durationMs: number;
  sizeBytes: number;
  title?: string | null;
}

/** Trims, truncates and returns a non-empty recording title, or null. */
export function normalizeScreenRecordingTitle(value: unknown): string | null {
  let title: string | null = null;
  if (typeof value === "string") {
    const trimmed = value.trim();
    if (trimmed.length > 0) {
      title = trimmed.slice(0, MAX_SCREEN_RECORDING_TITLE_LENGTH);
    }
  }
  return title;
}

/**
 * Validates recording metadata sent by the browser before creating an upload URL.
 * Returns an error message, or null when the metadata is valid.
 */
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
