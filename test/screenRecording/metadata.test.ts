import { describe, expect, it, vi } from "vitest";

import { getScreenRecordingMetadataError } from "@src/lib/screenRecording/api/create";
import {
  getDefaultRecordingTitle,
  MAX_SCREEN_RECORDING_DURATION_MS,
  MAX_SCREEN_RECORDING_TITLE_LENGTH,
  MAX_SCREEN_RECORDING_UPLOAD_BYTES,
} from "@src/lib/screenRecording/metadata";

import { recordingMeta as meta } from "./fixtures/recording";

vi.mock(
  "astro:env/server",
  async () => (await import("../support/mocks/env")).envMock,
);
vi.mock(
  "@src/lib/database",
  async () => (await import("./mocks/screenRecording")).databaseMock,
);
vi.mock(
  "@src/lib/supabase",
  async () => (await import("./mocks/screenRecording")).supabaseMock,
);
vi.mock(
  "@src/lib/auth",
  async () => (await import("./mocks/screenRecording")).authModule,
);

describe("screen recording metadata", () => {
  it("generates default recording titles with local timestamp", () => {
    expect(getDefaultRecordingTitle(new Date(2026, 11, 25, 9, 5))).toBe(
      "Registrazione schermo 2026-12-25 09:05",
    );
  });

  it("validates metadata boundaries", () => {
    const cases: Array<[unknown, string | null]> = [
      [null, "Invalid request body"],
      [{ ...meta, mimeType: "text/html" }, "Unsupported video format"],
      [{ ...meta, durationMs: 0 }, "Invalid recording duration"],
      [
        { ...meta, durationMs: MAX_SCREEN_RECORDING_DURATION_MS + 1 },
        "Invalid recording duration",
      ],
      [{ ...meta, durationMs: Number.NaN }, "Invalid recording duration"],
      [{ ...meta, sizeBytes: 0 }, "Invalid recording size"],
      [
        { ...meta, sizeBytes: MAX_SCREEN_RECORDING_UPLOAD_BYTES + 1 },
        "Invalid recording size",
      ],
      [{ ...meta, sizeBytes: Number.NaN }, "Invalid recording size"],
      [
        { ...meta, title: "x".repeat(MAX_SCREEN_RECORDING_TITLE_LENGTH + 1) },
        "Invalid recording title",
      ],
      [meta, null],
      [
        {
          ...meta,
          mimeType: "video/mp4",
          title: "x".repeat(MAX_SCREEN_RECORDING_TITLE_LENGTH),
        },
        null,
      ],
    ];

    for (const [value, expected] of cases) {
      expect(getScreenRecordingMetadataError(value)).toBe(expected);
    }
  });
});
