// @vitest-environment happy-dom
import { describe, expect, it } from "vitest";

import {
  MAX_SCREEN_RECORDING_DURATION_MS,
  MAX_SCREEN_RECORDING_TITLE_LENGTH,
  MAX_SCREEN_RECORDING_UPLOAD_BYTES,
} from "@src/lib/screenRecording/constants";
import {
  getScreenRecordingMetadataError,
  normalizeScreenRecordingTitle,
} from "@src/lib/screenRecording/validation";

describe("screen recording validation", () => {
  it("validates recording metadata", () => {
    const validMeta = {
      mimeType: "video/webm;codecs=vp9,opus",
      durationMs: 60_000,
      sizeBytes: 1024,
    };

    expect(getScreenRecordingMetadataError(validMeta)).toBeNull();
    expect(getScreenRecordingMetadataError(null)).toBe("Invalid request body");
    expect(
      getScreenRecordingMetadataError({
        ...validMeta,
        mimeType: "text/html",
      }),
    ).toBe("Unsupported video format");
    expect(
      getScreenRecordingMetadataError({
        ...validMeta,
        durationMs: MAX_SCREEN_RECORDING_DURATION_MS + 1,
      }),
    ).toBe("Invalid recording duration");
    expect(
      getScreenRecordingMetadataError({ ...validMeta, durationMs: 0 }),
    ).toBe("Invalid recording duration");
    expect(
      getScreenRecordingMetadataError({
        ...validMeta,
        sizeBytes: MAX_SCREEN_RECORDING_UPLOAD_BYTES + 1,
      }),
    ).toBe("Invalid recording size");
    expect(
      getScreenRecordingMetadataError({ ...validMeta, title: "Title" }),
    ).toBeNull();
    expect(
      getScreenRecordingMetadataError({ ...validMeta, title: null }),
    ).toBeNull();
    expect(getScreenRecordingMetadataError({ ...validMeta, title: 42 })).toBe(
      "Invalid recording title",
    );
    expect(
      getScreenRecordingMetadataError({
        ...validMeta,
        title: "a".repeat(MAX_SCREEN_RECORDING_TITLE_LENGTH + 1),
      }),
    ).toBe("Invalid recording title");
  });

  it("normalizes recording titles", () => {
    expect(normalizeScreenRecordingTitle("  Hello  ")).toBe("Hello");
    expect(normalizeScreenRecordingTitle("   ")).toBeNull();
    expect(normalizeScreenRecordingTitle(null)).toBeNull();
    expect(normalizeScreenRecordingTitle(42)).toBeNull();
    expect(
      normalizeScreenRecordingTitle(
        "a".repeat(MAX_SCREEN_RECORDING_TITLE_LENGTH + 10),
      ),
    ).toHaveLength(MAX_SCREEN_RECORDING_TITLE_LENGTH);
  });
});
