// @vitest-environment happy-dom
import { expect, it, vi } from "vitest";

import { uploadScreenRecording } from "@src/lib/screenRecording/upload";

import { jsonResponse } from "../support/http";

import { RECORDING_ID, RECORDING_URL } from "./fixtures/recording";

it("uploads the blob with progress and returns the final url", async () => {
  let xhr: {
    open: ReturnType<typeof vi.fn>;
    setRequestHeader: ReturnType<typeof vi.fn>;
    send: ReturnType<typeof vi.fn>;
    upload: { onprogress?: (event: ProgressEvent) => void };
    onload?: () => void;
    status: number;
  } | null = null;
  const fetchMock = vi
    .fn()
    .mockResolvedValueOnce(
      jsonResponse(
        {
          data: {
            id: RECORDING_ID,
            uploadUrl: "https://storage.example/upload",
          },
        },
        201,
      ),
    )
    .mockResolvedValueOnce(jsonResponse({ data: { url: RECORDING_URL } }));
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
  xhr!.upload.onprogress?.({
    lengthComputable: true,
    loaded: 5,
    total: 10,
  } as ProgressEvent);
  xhr!.onload?.();

  await expect(promise).resolves.toBe(
    `${window.location.origin}/screen-recordings/${RECORDING_ID}`,
  );
  expect(onProgress.mock.calls.map(([value]) => value)).toEqual([0, 50, 100]);
  expect(fetchMock.mock.calls[1][0]).toBe(
    `/api/screen-recordings/${RECORDING_ID}/complete`,
  );
});
