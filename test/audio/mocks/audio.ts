import { vi } from "vitest";

export const audioMocks = {
  setupCanvasContext: vi.fn(),
  drawWave: vi.fn(),
  drawSpectrum: vi.fn(),
  getPitch: vi.fn(),
  pitchIsSimilarTo: vi.fn(
    (a: number, b: number, tolerance = 5) => Math.abs(a - b) <= tolerance,
  ),
};

export const audioUtilsModule = { audioUtils: audioMocks };

export function setupAudioEnvironment() {
  const getUserMedia = vi.fn().mockResolvedValue({});
  const analyser = {
    fftSize: 0,
    frequencyBinCount: 1024,
    getByteTimeDomainData: vi.fn(),
    getByteFrequencyData: vi.fn(),
    getFloatTimeDomainData: vi.fn(),
  };
  const sourceConnect = vi.fn();
  let frameCallback: FrameRequestCallback | undefined;

  const requestFrame = vi.fn((callback: FrameRequestCallback) => {
    frameCallback = callback;
    return 1;
  });
  const AudioContextMock = vi.fn(function () {
    return {
      sampleRate: 48000,
      createMediaStreamSource: vi.fn(() => ({ connect: sourceConnect })),
      createAnalyser: vi.fn(() => analyser),
    };
  });

  vi.stubGlobal("navigator", { mediaDevices: { getUserMedia } });
  vi.stubGlobal("requestAnimationFrame", requestFrame);
  vi.stubGlobal("AudioContext", AudioContextMock);

  return {
    getUserMedia,
    analyser,
    sourceConnect,
    requestFrame,
    runFrame: (frame: number) => frameCallback?.(frame),
  };
}
