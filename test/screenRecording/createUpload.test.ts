import { beforeEach, describe, expect, it, vi } from "vitest";

import { POST as createScreenRecordingUpload } from "@src/pages/api/screen-recordings/index";

import { recordingMeta as meta } from "./fixtures/recording";
import {
  authApiMock,
  databaseMock,
  setupScreenRecordingMocks,
  storageFromMock,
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

const createReq = (body: unknown) =>
  ({
    request: new Request("http://localhost/api/screen-recordings", {
      method: "POST",
      body: JSON.stringify(body),
    }),
    clientAddress: "203.0.113.10",
  }) as unknown as Parameters<typeof createScreenRecordingUpload>[0];

describe("create screen recording upload", () => {
  beforeEach(setupScreenRecordingMocks);

  it("validates requests, enforces the rate limit and creates a signed upload", async () => {
    expect(
      (
        await createScreenRecordingUpload(
          createReq({ ...meta, mimeType: "text/html" }),
        )
      ).status,
    ).toBe(400);
    databaseMock.countRecentScreenRecordingsByIp.mockResolvedValue(10);
    expect((await createScreenRecordingUpload(createReq(meta))).status).toBe(
      429,
    );
    databaseMock.countRecentScreenRecordingsByIp.mockResolvedValue(0);
    authApiMock.getSession.mockResolvedValue({ user: { id: "user-1" } });
    const created = await createScreenRecordingUpload(createReq(meta));

    expect(created.status).toBe(201);
    const payload = await created.json();
    expect(payload).toEqual({
      data: {
        id: expect.any(String),
        uploadUrl: "https://storage.example/upload",
      },
    });
    expect(databaseMock.createScreenRecording).toHaveBeenCalledWith(
      expect.objectContaining({ userId: "user-1", title: "Demo" }),
    );
    expect(storageFromMock).toHaveBeenCalledWith("box");
    expect(storageSdkMock.createSignedUploadUrl).toHaveBeenCalledWith(
      `screen-recordings/${payload.data.id}/video.webm`,
    );
  });
});
