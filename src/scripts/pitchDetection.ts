import { audioUtils } from "@src/lib/audioUtils";

export function initPitchDetection() {
  const canvasEl = document.getElementById("canvas") as HTMLCanvasElement;
  const micButton = document.getElementById(
    "nomic",
  ) as HTMLButtonElement | null;
  const controller = new AbortController();
  const { signal } = controller;
  let frameId: number | undefined;
  let audioContext: AudioContext | undefined;

  const setupAudioContext = (stream: MediaStream) => {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    const context = new AudioCtx();
    audioContext = context;
    const source = context.createMediaStreamSource(stream);
    const analyser = context.createAnalyser();
    analyser.fftSize = 2048;
    source.connect(analyser);
    //source.connect(context.destination);

    audioUtils.setupCanvasContext(canvasEl);
    const bufferLength = analyser.fftSize;
    const dataArray = new Uint8Array(bufferLength);
    const bufferLengthAlt = analyser.frequencyBinCount;
    const dataArrayAlt = new Uint8Array(bufferLengthAlt);
    const dataArrayValues = new Float32Array(bufferLength);

    let previousValueToDisplay = -1;
    let smoothingCount = 0;
    const smoothingCountThreshold = 5;

    function draw() {
      if (!signal.aborted) {
        analyser.getByteTimeDomainData(dataArray);
        audioUtils.drawWave(dataArray);

        analyser.getByteFrequencyData(dataArrayAlt);
        audioUtils.drawSpectrum(dataArrayAlt);

        analyser.getFloatTimeDomainData(dataArrayValues);
        displayNote(audioUtils.getPitch(dataArrayValues, context.sampleRate));

        frameId = requestAnimationFrame(draw);
      }
    }
    draw();

    function displayNote(pitch: { frequency: number; note: string }) {
      if (
        pitch.frequency !== -1 &&
        audioUtils.pitchIsSimilarTo(pitch.frequency, previousValueToDisplay) &&
        smoothingCount < smoothingCountThreshold
      ) {
        smoothingCount++;
      } else {
        previousValueToDisplay = pitch.frequency;
        smoothingCount = 0;
        (document.getElementById("frequency") as HTMLElement).innerText =
          (pitch.frequency > 0 ? pitch.frequency : 0) + " Hz";
        (document.getElementById("note") as HTMLElement).innerText =
          pitch.frequency > 0 ? pitch.note : "...";
      }
    }
  };

  function getMicrophone() {
    const constraints = { audio: true };
    navigator.mediaDevices
      .getUserMedia(constraints)
      .then((stream) => {
        if (!signal.aborted) {
          if (micButton) micButton.hidden = true;
          setupAudioContext(stream);
        }
      })
      .catch(function (error) {
        if (!signal.aborted) {
          if (micButton) micButton.hidden = false;
          console.error("Pitch detection failed", error);
        }
      });
  }

  if (!navigator?.mediaDevices?.getUserMedia) {
    console.warn("Impossibile rilevare microfono.");
  } else {
    getMicrophone();
  }

  return {
    destroy() {
      controller.abort();
      if (frameId !== undefined) cancelAnimationFrame(frameId);
      audioContext?.close?.();
    },
  };
}
