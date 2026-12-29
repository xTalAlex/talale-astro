import { beforeEach, describe, expect, it, vi } from "vitest";

import { parseScreenRecordingUpdates } from "@src/lib/screenRecording/api/update";
import { MAX_SCREEN_RECORDING_TITLE_LENGTH } from "@src/lib/screenRecording/metadata";

import {
  databaseMock,
  setupScreenRecordingMocks,
} from "./mocks/screenRecording";

vi.mock(
  "@src/lib/database",
  async () => (await import("./mocks/screenRecording")).databaseMock,
);
vi.mock(
  "@src/lib/auth",
  async () => (await import("./mocks/screenRecording")).authModule,
);

describe("parse screen recording updates", () => {
  beforeEach(setupScreenRecordingMocks);

  it("trims a valid title without touching the owner", async () => {
    await expect(
      parseScreenRecordingUpdates({ title: "  New title  " }, false),
    ).resolves.toEqual({ updates: { title: "New title" }, error: null });
    expect(databaseMock.getUserById).not.toHaveBeenCalled();
  });

  it("validates the title length and type", async () => {
    await expect(
      parseScreenRecordingUpdates({ title: "   " }, false),
    ).resolves.toEqual({
      updates: {},
      error: "Invalid recording title",
    });
    await expect(
      parseScreenRecordingUpdates(
        { title: "x".repeat(MAX_SCREEN_RECORDING_TITLE_LENGTH + 1) },
        false,
      ),
    ).resolves.toEqual({ updates: {}, error: "Invalid recording title" });
    await expect(
      parseScreenRecordingUpdates({ title: 42 }, false),
    ).resolves.toEqual({ updates: {}, error: "Invalid recording title" });
  });

  it("allows admins to assign an existing user", async () => {
    databaseMock.getUserById.mockResolvedValue({ id: "user-2" });

    await expect(
      parseScreenRecordingUpdates({ userId: "user-2" }, true),
    ).resolves.toEqual({ updates: { userId: "user-2" }, error: null });
    expect(databaseMock.getUserById).toHaveBeenCalledWith("user-2");
  });

  it("allows admins to unassign a user", async () => {
    await expect(
      parseScreenRecordingUpdates({ userId: null }, true),
    ).resolves.toEqual({ updates: { userId: null }, error: null });
  });

  it("forbids ownership changes from non-admins", async () => {
    await expect(
      parseScreenRecordingUpdates({ userId: "user-2" }, false),
    ).resolves.toEqual({ updates: {}, error: "Forbidden" });
    expect(databaseMock.getUserById).not.toHaveBeenCalled();
  });

  it("rejects invalid and unknown admin assignments", async () => {
    await expect(
      parseScreenRecordingUpdates({ userId: "   " }, true),
    ).resolves.toEqual({ updates: {}, error: "Invalid user id" });
    await expect(
      parseScreenRecordingUpdates({ userId: 7 }, true),
    ).resolves.toEqual({ updates: {}, error: "Invalid user id" });
    await expect(
      parseScreenRecordingUpdates({ userId: "missing" }, true),
    ).resolves.toEqual({ updates: {}, error: "User not found" });
  });

  it("returns empty updates when no editable field is provided", async () => {
    await expect(parseScreenRecordingUpdates({}, true)).resolves.toEqual({
      updates: {},
      error: null,
    });
  });
});
