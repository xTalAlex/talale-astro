import { beforeEach, describe, expect, it, vi } from "vitest";

import { PATCH as updateRecordingRoute } from "@src/pages/api/screen-recordings/[id]/index";

import { RECORDING_ID, recordingRecord } from "./fixtures/recording";
import {
  databaseMock,
  getSessionUserMock,
  setupScreenRecordingMocks,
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

const patchReq = (body: unknown, id: string | undefined = RECORDING_ID) =>
  ({
    params: { id },
    request: new Request(`http://localhost/api/screen-recordings/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    }),
  }) as unknown as Parameters<typeof updateRecordingRoute>[0];

const loginAsOwner = () => {
  getSessionUserMock.mockResolvedValue({ id: "user-1", role: "user" });
  databaseMock.getScreenRecordingById.mockResolvedValue(recordingRecord);
};

describe("update screen recording", () => {
  beforeEach(setupScreenRecordingMocks);

  it("updates a title for the owner", async () => {
    loginAsOwner();
    databaseMock.updateScreenRecording.mockResolvedValue({
      ...recordingRecord,
      title: "New title",
    });
    const response = await updateRecordingRoute(
      patchReq({ title: "  New title  " }),
    );

    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({
      data: { id: RECORDING_ID, title: "New title", userId: "user-1" },
    });
    expect(databaseMock.updateScreenRecording).toHaveBeenCalledWith(
      RECORDING_ID,
      { title: "New title" },
    );
  });

  it("lets admins reassign a recording to another user", async () => {
    getSessionUserMock.mockResolvedValue({ id: "admin-1", role: "admin" });
    databaseMock.getScreenRecordingById.mockResolvedValue(recordingRecord);
    databaseMock.getUserById.mockResolvedValue({ id: "user-2" });
    databaseMock.updateScreenRecording.mockResolvedValue({
      ...recordingRecord,
      userId: "user-2",
    });
    const response = await updateRecordingRoute(patchReq({ userId: "user-2" }));

    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({
      data: { id: RECORDING_ID, title: "Demo", userId: "user-2" },
    });
    expect(databaseMock.getUserById).toHaveBeenCalledWith("user-2");
    expect(databaseMock.updateScreenRecording).toHaveBeenCalledWith(
      RECORDING_ID,
      { userId: "user-2" },
    );
  });

  it("forbids ownership changes and edits from other users", async () => {
    loginAsOwner();
    expect(
      (await updateRecordingRoute(patchReq({ userId: "user-2" }))).status,
    ).toBe(403);

    getSessionUserMock.mockResolvedValue({ id: "user-2", role: "user" });
    expect(
      (await updateRecordingRoute(patchReq({ title: "New" }))).status,
    ).toBe(403);
    expect(databaseMock.updateScreenRecording).not.toHaveBeenCalled();
  });

  it("validates id, session and recording existence", async () => {
    loginAsOwner();
    expect(
      (await updateRecordingRoute(patchReq({ title: "x" }, ""))).status,
    ).toBe(400);
    getSessionUserMock.mockResolvedValue(null);
    expect((await updateRecordingRoute(patchReq({ title: "x" }))).status).toBe(
      403,
    );
    getSessionUserMock.mockResolvedValue({ id: "user-1", role: "user" });
    databaseMock.getScreenRecordingById.mockResolvedValue(null);
    expect((await updateRecordingRoute(patchReq({ title: "x" }))).status).toBe(
      404,
    );
  });

  it("rejects invalid bodies and empty updates", async () => {
    loginAsOwner();
    expect((await updateRecordingRoute(patchReq(null))).status).toBe(400);
    expect((await updateRecordingRoute(patchReq({ title: "  " }))).status).toBe(
      400,
    );
    expect((await updateRecordingRoute(patchReq({}))).status).toBe(400);
    const malformed = {
      ...patchReq({}),
      request: new Request("http://localhost/api/screen-recordings/rec-1", {
        method: "PATCH",
        body: "{",
      }),
    } as unknown as Parameters<typeof updateRecordingRoute>[0];
    expect((await updateRecordingRoute(malformed)).status).toBe(400);
  });

  it("logs update failures and returns the default error", async () => {
    const log = vi.spyOn(console, "error").mockImplementation(() => {});
    loginAsOwner();
    databaseMock.updateScreenRecording.mockRejectedValue(new Error("db down"));
    const response = await updateRecordingRoute(patchReq({ title: "New" }));

    expect(response.status).toBe(500);
    expect(await response.json()).toEqual({
      data: null,
      error: "Failed to update screen recording",
    });
    expect(log).toHaveBeenCalled();
  });
});
