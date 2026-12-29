// @vitest-environment happy-dom
import { beforeEach, describe, expect, it, vi } from "vitest";

import { getScreenRecordingMetadataError } from "@src/lib/screenRecording/api/create";
import {
  getDefaultRecordingTitle,
  MAX_SCREEN_RECORDING_DURATION_MS,
  MAX_SCREEN_RECORDING_TITLE_LENGTH,
  MAX_SCREEN_RECORDING_UPLOAD_BYTES,
} from "@src/lib/screenRecording/metadata";
import { uploadScreenRecording } from "@src/lib/screenRecording/upload";
import { POST as completeScreenRecording } from "@src/pages/api/screen-recordings/[id]/complete";
import { POST as createScreenRecordingUpload } from "@src/pages/api/screen-recordings/index";

import { cleanupAfterEach } from "./helpers";

const mocks = vi.hoisted(() => ({
  db: {
    countRecentScreenRecordingsByIp: vi.fn(),
    createScreenRecording: vi.fn(),
    getScreenRecordingById: vi.fn(),
    updateScreenRecording: vi.fn(),
  },
  auth: { getSession: vi.fn() },
  supabase: { getSupabaseConfig: vi.fn() },
  sdk: {
    createSignedUploadUrl: vi.fn(),
    list: vi.fn(),
    remove: vi.fn(),
    getPublicUrl: vi.fn(),
  },
  from: vi.fn(),
}));

vi.mock("astro:env/server", () => ({
  getSecret: (key: string) => process.env[key],
}));
vi.mock("@src/lib/database", () => mocks.db);
vi.mock("@src/lib/auth", () => ({ auth: { api: mocks.auth } }));
vi.mock("@src/lib/supabase", () => mocks.supabase);
cleanupAfterEach();

const meta = {
  mimeType: "video/webm;codecs=vp9,opus",
  durationMs: 45_000,
  sizeBytes: 500_000,
  title: "  Demo  ",
};
const ID = "rec-1";
const PATH = `screen-recordings/${ID}/video.webm`;
const URL = `https://storage.example/public/${PATH}`;
const response = (status: number, body: unknown) => ({
  ok: status >= 200 && status < 300,
  status,
  json: async () => body,
});
const createReq = (body: unknown) =>
  ({
    request: new Request("http://localhost/api/screen-recordings", {
      method: "POST",
      body: JSON.stringify(body),
    }),
    clientAddress: "203.0.113.10",
  }) as unknown as Parameters<typeof createScreenRecordingUpload>[0];
const completeReq = () =>
  ({ params: { id: ID } }) as unknown as Parameters<
    typeof completeScreenRecording
  >[0];

describe("screen recording", () => {
  beforeEach(() => {
    vi.stubEnv("BETTER_AUTH_SECRET", "test-secret");
    vi.stubEnv("SUPABASE_BUCKET", "box");
    mocks.auth.getSession.mockResolvedValue(null);
    mocks.db.countRecentScreenRecordingsByIp.mockResolvedValue(0);
    mocks.db.createScreenRecording.mockResolvedValue({});
    mocks.db.getScreenRecordingById.mockResolvedValue(null);
    mocks.db.updateScreenRecording.mockResolvedValue({});
    mocks.from.mockReturnValue(mocks.sdk);
    mocks.sdk.createSignedUploadUrl.mockResolvedValue({
      data: { signedUrl: "https://storage.example/upload" },
      error: null,
    });
    mocks.sdk.list.mockResolvedValue({
      data: [
        {
          name: "video.webm",
          metadata: { size: 500_000, mimetype: "video/webm" },
        },
      ],
      error: null,
    });
    mocks.sdk.remove.mockResolvedValue({ error: null });
    mocks.sdk.getPublicUrl.mockReturnValue({ data: { publicUrl: URL } });
    mocks.supabase.getSupabaseConfig.mockReturnValue({
      url: "https://projectref.supabase.co",
      client: { storage: { from: mocks.from } },
    });
  });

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

  it("uploads the blob with progress and returns the final url", async () => {
    let xhr: any = null;
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce(
        response(201, {
          data: { id: ID, uploadUrl: "https://storage.example/upload" },
        }),
      )
      .mockResolvedValueOnce(response(200, { data: { url: URL } }));
    const XHR = vi.fn(function FakeXMLHttpRequest() {
      xhr = {
        open: vi.fn(),
        setRequestHeader: vi.fn(),
        send: vi.fn(),
        upload: {},
        status: 200,
      };
      return xhr;
    });
    vi.stubGlobal("fetch", fetchMock);
    vi.stubGlobal("XMLHttpRequest", XHR);
    const onProgress = vi.fn();
    const promise = uploadScreenRecording({
      blob: new Blob(["video"], { type: "video/webm" }),
      mimeType: "video/webm",
      durationMs: 1000,
      title: " Demo ",
      onProgress,
    });
    await vi.waitFor(() => expect(xhr).not.toBeNull());
    xhr.upload.onprogress({ lengthComputable: true, loaded: 5, total: 10 });
    xhr.onload();
    await expect(promise).resolves.toBe(URL);
    expect(onProgress.mock.calls.map(([value]) => value)).toEqual([0, 50, 100]);
    expect(fetchMock.mock.calls[1][0]).toBe(
      `/api/screen-recordings/${ID}/complete`,
    );
  });

  it("validates requests, enforces the rate limit and creates a signed upload", async () => {
    expect(
      (
        await createScreenRecordingUpload(
          createReq({ ...meta, mimeType: "text/html" }),
        )
      ).status,
    ).toBe(400);
    mocks.db.countRecentScreenRecordingsByIp.mockResolvedValue(10);
    expect((await createScreenRecordingUpload(createReq(meta))).status).toBe(
      429,
    );
    mocks.db.countRecentScreenRecordingsByIp.mockResolvedValue(0);
    mocks.auth.getSession.mockResolvedValue({ user: { id: "user-1" } });
    const created = await createScreenRecordingUpload(createReq(meta));
    expect(created.status).toBe(201);
    const payload = await created.json();
    expect(payload).toEqual({
      data: {
        id: expect.any(String),
        uploadUrl: "https://storage.example/upload",
      },
    });
    expect(mocks.db.createScreenRecording).toHaveBeenCalledWith(
      expect.objectContaining({ userId: "user-1", title: "Demo" }),
    );
    expect(mocks.from).toHaveBeenCalledWith("box");
    expect(mocks.sdk.createSignedUploadUrl).toHaveBeenCalledWith(
      `screen-recordings/${payload.data.id}/video.webm`,
    );
  });

  it("completes valid uploads and cleans up invalid ones", async () => {
    mocks.db.getScreenRecordingById.mockResolvedValue({
      id: ID,
      path: PATH,
      status: "pending",
    });
    const completed = await completeScreenRecording(completeReq());
    expect(completed.status).toBe(200);
    expect(await completed.json()).toEqual({ data: { url: URL } });
    expect(mocks.db.updateScreenRecording).toHaveBeenCalledWith(ID, {
      status: "ready",
      sizeBytes: 500_000,
    });
    mocks.sdk.list.mockResolvedValue({
      data: [
        {
          name: "video.webm",
          metadata: { size: 500_000, mimetype: "text/html" },
        },
      ],
      error: null,
    });
    const rejected = await completeScreenRecording(completeReq());
    expect(rejected.status).toBe(400);
    expect(mocks.sdk.remove).toHaveBeenCalledWith([PATH]);
    expect(mocks.db.updateScreenRecording).toHaveBeenCalledWith(ID, {
      status: "rejected",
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
    expect(mocks.db.updateScreenRecording).toHaveBeenCalledWith(ID, {
      status: "rejected",
    });
  });

  it("keeps ready and rejected recordings idempotent", async () => {
    mocks.db.getScreenRecordingById.mockResolvedValue({
      id: ID,
      path: PATH,
      status: "ready",
    });
    const ready = await completeScreenRecording(completeReq());
    expect(ready.status).toBe(200);
    expect(await ready.json()).toEqual({ data: { url: URL } });
    mocks.db.getScreenRecordingById.mockResolvedValue({
      id: ID,
      path: PATH,
      status: "rejected",
    });
    expect((await completeScreenRecording(completeReq())).status).toBe(400);
    expect(mocks.sdk.list).not.toHaveBeenCalled();
    expect(mocks.sdk.remove).not.toHaveBeenCalled();
  });
});
