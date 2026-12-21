export function createRadioMediaSession() {
  let isSupported = false;

  function setup(handlers) {
    isSupported =
      typeof navigator !== "undefined" && "mediaSession" in navigator;

    if (isSupported) {
      const actions = {
        play: () => void handlers.play(),
        pause: () => handlers.pause(),
        stop: () => handlers.stop(),
        seekbackward: () => handlers.previousStation(),
        seekforward: () => handlers.nextStation(),
        previoustrack: () => handlers.previousStation(),
        nexttrack: () => handlers.nextStation(),
      };

      Object.entries(actions).forEach(([action, handler]) => {
        navigator.mediaSession.setActionHandler(action, handler);
      });
    }
  }

  function updateMetadata(station) {
    if (isSupported) {
      navigator.mediaSession.metadata = new MediaMetadata({
        title: station.name,
        artist: "talale.it",
        artwork: [
          {
            src: station.imgSrc,
          },
        ],
      });
    }
  }

  function setPlaybackState(state) {
    if (isSupported) {
      navigator.mediaSession.playbackState = state;
    }
  }

  return { setup, updateMetadata, setPlaybackState };
}
