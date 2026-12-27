import { beforeEach, describe, expect, it, vi } from "vitest";

import {
  getDefaultRecordingTitle,
  getScreenRecordingMetadataError,
  MAX_SCREEN_RECORDING_DURATION_MS,
  MAX_SCREEN_RECORDING_TITLE_LENGTH,
  MAX_SCREEN_RECORDING_UPLOAD_BYTES,
} from "@src/lib/screenRecording/metadata";
import { POST as completeScreenRecording } from "@src/pages/api/screen-recordings/[id]/complete";

import { cleanupAfterEach } from "./helpers";

const mocks = vi.hoisted(() => ({
  db: { getScreenRecordingById: vi.fn(), updateScreenRecordingStatus: vi.fn() },
  supabase: { getSupabaseConfig: vi.fn() },
  sdk: { list: vi.fn(), remove: vi.fn() },
  from: vi.fn(),
}));

vi.mock("astro:env/server", () => ({
  getSecret: (key: string) => process.env[key],
}));
vi.mock("@src/lib/database", () => mocks.db);
vi.mock("@src/lib/supabase", () => mocks.supabase);
cleanupAfterEach();

const meta = {
  mimeType: "video/webm;codecs=vp9,opus",
  durationMs: 45_000,
  sizeBytes: 500_000,
  title: "Demo",
};
const ID = "rec-1";
const PATH = `screen-recordings/${ID}/video.webm`;
const completeReq = () =>
  ({ params: { id: ID } }) as unknown as Parameters<
    typeof completeScreenRecording
  >[0];

describe("screen recording validation", () => {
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

  describe("completed upload validation", () => {
    beforeEach(() => {
      vi.stubEnv("SUPABASE_BUCKET", "box");
      mocks.db.getScreenRecordingById.mockResolvedValue(null);
      mocks.db.updateScreenRecordingStatus.mockResolvedValue({});
      mocks.from.mockReturnValue(mocks.sdk);
      mocks.sdk.remove.mockResolvedValue({ error: null });
      mocks.supabase.getSupabaseConfig.mockReturnValue({
        url: "https://projectref.supabase.co",
        client: { storage: { from: mocks.from } },
      });
    });

    it("rejects missing, interrupted and oversized uploads", async () => {
      expect((await completeScreenRecording(completeReq())).status).toBe(404);
      mocks.db.getScreenRecordingById.mockResolvedValue({
        id: ID,
        path: PATH,
        status: "pending",
      });
      mocks.sdk.list.mockResolvedValue({ data: [], error: null });
      expect((await completeScreenRecording(completeReq())).status).toBe(409);
      mocks.sdk.list.mockResolvedValue({
        data: [
          {
            name: "video.webm",
            metadata: {
              size: MAX_SCREEN_RECORDING_UPLOAD_BYTES + 1,
              mimetype: "video/webm",
            },
          },
        ],
        error: null,
      });
      expect((await completeScreenRecording(completeReq())).status).toBe(400);
      expect(mocks.sdk.remove).toHaveBeenCalledWith([PATH]);
      expect(mocks.db.updateScreenRecordingStatus).toHaveBeenCalledWith(ID, {
        status: "rejected",
      });
    });
  });
});
