/** Maximum allowed length for the user-editable recording title. */
export const MAX_SCREEN_RECORDING_TITLE_LENGTH = 200;

/** Maximum screen recording duration: 10 minutes (recorder default). */
export const MAX_SCREEN_RECORDING_DURATION_MS = 10 * 60 * 1000;

/** Hard upload limit kept slightly under the Supabase Free 50 MB cap. */
export const MAX_SCREEN_RECORDING_UPLOAD_BYTES = 47 * 1024 * 1024;

/** File extension supported for uploaded screen recordings. */
export type VideoFileExtension = "webm" | "mp4";

/** Map from base MIME type to the file extension used in storage paths. */
export const EXTENSION_BY_BASE_MIME_TYPE: Record<string, VideoFileExtension> = {
  "video/webm": "webm",
  "video/mp4": "mp4",
};

/** Strips codec parameters and normalizes a MIME type to its base type. */
export function getMimeBaseType(mimeType: string): string {
  return mimeType.split(";")[0].trim().toLowerCase();
}

/** Returns the file extension matching the MIME type, or null if unsupported. */
export function getVideoFileExtension(
  mimeType: string,
): VideoFileExtension | null {
  const extension = EXTENSION_BY_BASE_MIME_TYPE[getMimeBaseType(mimeType)];
  return extension ?? null;
}

/** Checks whether the MIME type is an allowed video container for recordings. */
export function isAllowedScreenRecordingMimeType(mimeType: string): boolean {
  return getVideoFileExtension(mimeType) !== null;
}

/** Metadata submitted by the browser before uploading a screen recording. */
export interface ScreenRecordingMeta {
  mimeType: string;
  durationMs: number;
  sizeBytes: number;
  title?: string | null;
}

/** Generates the hidden default title for a recording (prefix + local timestamp). */
export function getDefaultRecordingTitle(date = new Date()): string {
  const pad = (value: number) => String(value).padStart(2, "0");
  const timestamp = `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())} ${pad(date.getHours())}:${pad(date.getMinutes())}`;
  return `Registrazione schermo ${timestamp}`;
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
