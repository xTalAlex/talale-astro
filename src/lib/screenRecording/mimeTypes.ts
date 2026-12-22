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
