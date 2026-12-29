export const recordingResult = {
  blob: new Blob(["video"], { type: "video/webm" }),
  mimeType: "video/webm",
  durationMs: 5_000,
};

export const initialRecorderSnapshot = {
  status: "idle",
  recordingSupported: null,
  elapsedMs: 0,
  microphoneMuted: false,
  selectedMicrophoneId: "",
  microphones: [],
  microphonesLoading: false,
  microphonesError: null,
  result: null,
  previewUrl: null,
  error: null,
};

export function createRecorderSnapshot(
  overrides: Record<string, unknown> = {},
) {
  return { ...initialRecorderSnapshot, ...overrides };
}
