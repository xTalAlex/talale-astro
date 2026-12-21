import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import PitchDetectionPage from "@src/pages/pitch-detection.astro";
import { initPitchDetection } from "@src/scripts/pitchDetection";

import { cleanupAfterEach, renderAstroComponentToBody } from "./helpers";

cleanupAfterEach();

const audioMocks = vi.hoisted(() => ({
  setupCanvasContext: vi.fn(),
  drawWave: vi.fn(),
  drawSpectrum: vi.fn(),
  getPitch: vi.fn(),
  pitchIsSimilarTo: vi.fn(
    (a: number, b: number, tolerance = 5) => Math.abs(a - b) <= tolerance,
  ),
}));

vi.mock("@src/data/posts", () => ({ posts: [] }));
vi.mock("@src/lib/audioUtils", () => ({ audioUtils: audioMocks }));

function setupAudioEnvironment() {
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

let pitchDetectionInstance: { destroy(): void } | undefined;

function startPitchDetection() {
  pitchDetectionInstance = initPitchDetection();
}

describe("pitch detection page", () => {
  let env: ReturnType<typeof setupAudioEnvironment>;

  beforeEach(async () => {
    await renderAstroComponentToBody(PitchDetectionPage);
    env = setupAudioEnvironment();
  });

  afterEach(() => {
    pitchDetectionInstance?.destroy();
    pitchDetectionInstance = undefined;
  });

  it("starts audio analysis, draws waveforms and displays the detected note", async () => {
    const stream = { id: "stream" };
    env.getUserMedia.mockResolvedValue(stream);
    audioMocks.getPitch.mockReturnValue({ frequency: 440, note: "A4" });

    startPitchDetection();
    await vi.waitFor(() =>
      expect(audioMocks.setupCanvasContext).toHaveBeenCalledWith(
        document.getElementById("canvas"),
      ),
    );
    expect(env.getUserMedia).toHaveBeenCalledWith({ audio: true });
    expect(document.getElementById("nomic")?.hidden).toBe(true);
    expect(env.analyser.fftSize).toBe(2048);
    expect(env.sourceConnect).toHaveBeenCalledWith(env.analyser);
    expect(audioMocks.drawWave).toHaveBeenCalledWith(new Uint8Array(2048));
    expect(audioMocks.drawSpectrum).toHaveBeenCalledWith(new Uint8Array(1024));
    expect(document.getElementById("frequency")?.innerText).toBe("440 Hz");
    expect(document.getElementById("note")?.innerText).toBe("A4");
    expect(env.requestFrame).toHaveBeenCalledTimes(1);
  });

  it("displays 0 Hz and dots when no pitch is detected", async () => {
    audioMocks.getPitch.mockReturnValue({ frequency: -1, note: "" });

    startPitchDetection();
    await vi.waitFor(() =>
      expect(document.getElementById("frequency")?.innerText).toBe("0 Hz"),
    );
    expect(document.getElementById("note")?.innerText).toBe("...");
  });

  it("ignores similar pitches for five frames before updating the display", async () => {
    audioMocks.getPitch
      .mockReturnValueOnce({ frequency: 440, note: "A4" })
      .mockReturnValue({ frequency: 442, note: "A4" });

    startPitchDetection();
    await vi.waitFor(() =>
      expect(document.getElementById("frequency")?.innerText).toBe("440 Hz"),
    );

    for (let frame = 0; frame < 5; frame++) {
      env.runFrame(frame);
    }
    expect(document.getElementById("frequency")?.innerText).toBe("440 Hz");
    expect(audioMocks.pitchIsSimilarTo).toHaveBeenCalled();

    env.runFrame(5);
    expect(document.getElementById("frequency")?.innerText).toBe("442 Hz");
  });

  it("shows the microphone button and logs an error when permission is denied", async () => {
    const error = new Error("Denied");
    env.getUserMedia.mockRejectedValue(error);
    vi.spyOn(console, "error").mockImplementation(() => {});
    document.getElementById("nomic")!.hidden = true;

    startPitchDetection();
    await vi.waitFor(() =>
      expect(document.getElementById("nomic")?.hidden).toBe(false),
    );
    expect(console.error).toHaveBeenCalledWith("Pitch detection failed", error);
    expect(audioMocks.setupCanvasContext).not.toHaveBeenCalled();
  });

  it("warns when getUserMedia is not available", async () => {
    vi.stubGlobal("navigator", {});
    vi.spyOn(console, "warn").mockImplementation(() => {});

    startPitchDetection();
    expect(console.warn).toHaveBeenCalledWith(
      "Impossibile rilevare microfono.",
    );
    expect(audioMocks.setupCanvasContext).not.toHaveBeenCalled();
  });
});
