export const recordingMeta = {
  mimeType: "video/webm;codecs=vp9,opus",
  durationMs: 45_000,
  sizeBytes: 500_000,
  title: "  Demo  ",
};

export const RECORDING_ID = "rec-1";
export const RECORDING_PATH = `screen-recordings/${RECORDING_ID}/video.webm`;
export const RECORDING_URL = `https://storage.example/public/${RECORDING_PATH}`;

export const recordingRecord = {
  id: RECORDING_ID,
  userId: "user-1",
  path: RECORDING_PATH,
  title: "Demo",
  mimeType: "video/webm;codecs=vp9,opus",
  sizeBytes: 500_000,
  durationMs: 45_000,
  status: "pending",
  ipHash: "ip-hash",
  createdAt: new Date("2026-01-15T12:00:00.000Z"),
  updatedAt: new Date("2026-01-16T12:00:00.000Z"),
};

export const recordingUser = {
  id: "user-1",
  name: "Ada",
  email: "ada@example.com",
  image: null,
};

export const publicRecording = {
  id: RECORDING_ID,
  userId: "user-1",
  title: "Demo",
  mimeType: "video/webm;codecs=vp9,opus",
  sizeBytes: 500_000,
  durationMs: 45_000,
  status: "pending",
  createdAt: "2026-01-15T12:00:00.000Z",
  url: RECORDING_URL,
};

export function createScreenRecordings() {
  return [
    {
      ...publicRecording,
      status: "ready",
      user: {
        id: recordingUser.id,
        name: recordingUser.name,
        image: recordingUser.image,
      },
    },
    {
      ...publicRecording,
      id: "rec-2",
      title: "In corso",
      sizeBytes: 1000,
      durationMs: 5000,
      status: "pending",
      createdAt: "2026-01-16T12:00:00.000Z",
      url: "https://storage.example/pending",
      user: {
        id: recordingUser.id,
        name: recordingUser.name,
        image: recordingUser.image,
      },
    },
  ];
}
