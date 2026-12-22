// @vitest-environment happy-dom
import { describe, expect, it } from "vitest";

import {
  getMimeBaseType,
  getVideoFileExtension,
  isAllowedScreenRecordingMimeType,
} from "@src/lib/screenRecording/mimeTypes";

describe("screen recording MIME types", () => {
  it("recognizes allowed video mime types and extensions", () => {
    expect(getMimeBaseType("video/webm;codecs=vp9,opus")).toBe("video/webm");
    expect(isAllowedScreenRecordingMimeType("video/webm;codecs=vp9,opus")).toBe(
      true,
    );
    expect(isAllowedScreenRecordingMimeType("video/webm")).toBe(true);
    expect(isAllowedScreenRecordingMimeType("video/mp4;codecs=avc1")).toBe(
      true,
    );
    expect(isAllowedScreenRecordingMimeType("text/html")).toBe(false);
    expect(getVideoFileExtension("video/webm;codecs=vp9,opus")).toBe("webm");
    expect(getVideoFileExtension("video/mp4")).toBe("mp4");
    expect(getVideoFileExtension("image/png")).toBeNull();
  });
});
