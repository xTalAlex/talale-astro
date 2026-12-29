import { vi } from "vitest";

export const uploadScreenRecordingMock = vi.fn();

export function setupUploadMock() {
  uploadScreenRecordingMock
    .mockReset()
    .mockResolvedValue("https://storage.example/video.webm");
  return uploadScreenRecordingMock;
}
