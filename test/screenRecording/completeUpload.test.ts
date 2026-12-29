import { beforeEach, describe, expect, it, vi } from "vitest";

import { MAX_SCREEN_RECORDING_UPLOAD_BYTES } from "@src/lib/screenRecording/metadata";
import { POST as completeScreenRecording } from "@src/pages/api/screen-recordings/[id]/complete";

import {
  RECORDING_ID,
  RECORDING_PATH,
  RECORDING_URL,
} from "./fixtures/recording";
import {
  databaseMock,
  setupScreenRecordingMocks,
  storageSdkMock,
} from "./mocks/screenRecording";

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

const completeReq = () =>
  ({ params: { id: RECORDING_ID } }) as unknown as Parameters<
    typeof completeScreenRecording
  >[0];

describe("complete screen recording upload", () => {
  beforeEach(setupScreenRecordingMocks);

  it("completes valid uploads and cleans up invalid ones", async () => {
    databaseMock.getScreenRecordingById.mockResolvedValue({
      id: RECORDING_ID,
      path: RECORDING_PATH,
      status: "pending",
    });
    const completed = await completeScreenRecording(completeReq());

    expect(completed.status).toBe(200);
    expect(await completed.json()).toEqual({ data: { url: RECORDING_URL } });
    expect(databaseMock.updateScreenRecording).toHaveBeenCalledWith(
      RECORDING_ID,
      { status: "ready", sizeBytes: 500_000 },
    );

    storageSdkMock.list.mockResolvedValue({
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
    expect(storageSdkMock.remove).toHaveBeenCalledWith([RECORDING_PATH]);
    expect(databaseMock.updateScreenRecording).toHaveBeenCalledWith(
      RECORDING_ID,
      { status: "rejected" },
    );
  });

  it("rejects missing, interrupted and oversized uploads", async () => {
    expect((await completeScreenRecording(completeReq())).status).toBe(404);
    databaseMock.getScreenRecordingById.mockResolvedValue({
      id: RECORDING_ID,
      path: RECORDING_PATH,
      status: "pending",
    });
    storageSdkMock.list.mockResolvedValue({ data: [], error: null });
    expect((await completeScreenRecording(completeReq())).status).toBe(409);
    storageSdkMock.list.mockResolvedValue({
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
    expect(storageSdkMock.remove).toHaveBeenCalledWith([RECORDING_PATH]);
    expect(databaseMock.updateScreenRecording).toHaveBeenCalledWith(
      RECORDING_ID,
      { status: "rejected" },
    );
  });

  it("keeps ready and rejected recordings idempotent", async () => {
    databaseMock.getScreenRecordingById.mockResolvedValue({
      id: RECORDING_ID,
      path: RECORDING_PATH,
      status: "ready",
    });
    const ready = await completeScreenRecording(completeReq());

    expect(ready.status).toBe(200);
    expect(await ready.json()).toEqual({ data: { url: RECORDING_URL } });
    databaseMock.getScreenRecordingById.mockResolvedValue({
      id: RECORDING_ID,
      path: RECORDING_PATH,
      status: "rejected",
    });
    expect((await completeScreenRecording(completeReq())).status).toBe(400);
    expect(storageSdkMock.list).not.toHaveBeenCalled();
    expect(storageSdkMock.remove).not.toHaveBeenCalled();
  });
});
