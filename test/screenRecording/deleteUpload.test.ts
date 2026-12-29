import { beforeEach, describe, expect, it, vi } from "vitest";

import { DELETE as deleteRecordingRoute } from "@src/pages/api/screen-recordings/[id]/index";

import {
  RECORDING_ID,
  RECORDING_PATH,
  recordingRecord,
} from "./fixtures/recording";
import {
  databaseMock,
  getSessionUserMock,
  setupScreenRecordingMocks,
  storageSdkMock,
  supabaseMock,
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

const deleteReq = (id: string | undefined = RECORDING_ID) =>
  ({
    params: { id },
    request: new Request(`http://localhost/api/screen-recordings/${id}`, {
      method: "DELETE",
    }),
  }) as unknown as Parameters<typeof deleteRecordingRoute>[0];

describe("delete screen recording", () => {
  beforeEach(setupScreenRecordingMocks);

  it("deletes a recording owned by the requester with its stored object", async () => {
    getSessionUserMock.mockResolvedValue({ id: "user-1", role: "user" });
    databaseMock.getScreenRecordingById.mockResolvedValue(recordingRecord);
    const response = await deleteRecordingRoute(deleteReq());

    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({ data: { id: RECORDING_ID } });
    expect(storageSdkMock.remove).toHaveBeenCalledWith([RECORDING_PATH]);
    expect(databaseMock.deleteScreenRecording).toHaveBeenCalledWith(
      RECORDING_ID,
    );
  });

  it("lets admins delete recordings owned by another user", async () => {
    getSessionUserMock.mockResolvedValue({ id: "admin-1", role: "admin" });
    databaseMock.getScreenRecordingById.mockResolvedValue(recordingRecord);
    const response = await deleteRecordingRoute(deleteReq());

    expect(response.status).toBe(200);
    expect(databaseMock.deleteScreenRecording).toHaveBeenCalledWith(
      RECORDING_ID,
    );
  });

  it("rejects users who do not own the recording", async () => {
    getSessionUserMock.mockResolvedValue({ id: "user-2", role: "user" });
    databaseMock.getScreenRecordingById.mockResolvedValue(recordingRecord);
    const response = await deleteRecordingRoute(deleteReq());

    expect(response.status).toBe(403);
    expect(await response.json()).toEqual({ data: null, error: "Forbidden" });
    expect(storageSdkMock.remove).not.toHaveBeenCalled();
  });

  it("validates id, session and recording existence", async () => {
    expect((await deleteRecordingRoute(deleteReq(""))).status).toBe(400);
    getSessionUserMock.mockResolvedValue(null);
    expect((await deleteRecordingRoute(deleteReq())).status).toBe(403);
    getSessionUserMock.mockResolvedValue({ id: "user-1", role: "user" });
    expect((await deleteRecordingRoute(deleteReq())).status).toBe(404);
  });

  it("reports unconfigured storage and failed object deletion", async () => {
    const log = vi.spyOn(console, "error").mockImplementation(() => {});
    getSessionUserMock.mockResolvedValue({ id: "user-1", role: "user" });
    supabaseMock.getSupabaseConfig.mockReturnValue(null);
    expect((await deleteRecordingRoute(deleteReq())).status).toBe(500);

    setupScreenRecordingMocks();
    getSessionUserMock.mockResolvedValue({ id: "user-1", role: "user" });
    databaseMock.getScreenRecordingById.mockResolvedValue(recordingRecord);
    storageSdkMock.remove.mockResolvedValue({
      error: { message: "storage failed" },
    });
    const response = await deleteRecordingRoute(deleteReq());

    expect(response.status).toBe(500);
    expect(await response.json()).toEqual({
      data: null,
      error: "Failed to delete screen recording",
    });
    expect(databaseMock.deleteScreenRecording).not.toHaveBeenCalled();
    expect(log).toHaveBeenCalled();
  });
});
