export function createRadioStream(audioPlayer) {
  let hls = null;
  let loadedUrl = null;

  async function prepareHlsStation(station, isCurrentPlaybackRequest) {
    const { default: Hls } = await import("hls.js/light");
    if (isCurrentPlaybackRequest()) {
      if (Hls.isSupported()) {
        if (!hls) hls = new Hls();
        hls.loadSource(station.url);
        hls.attachMedia(audioPlayer.value);
      } else if (
        audioPlayer.value.canPlayType("application/vnd.apple.mpegurl")
      ) {
        audioPlayer.value.src = station.url;
      }
      loadedUrl = station.url;
    }
  }

  async function prepareStation(station, isCurrentPlaybackRequest) {
    if (isCurrentPlaybackRequest() && loadedUrl !== station.url) {
      if (station.url.includes(".m3u8")) {
        await prepareHlsStation(station, isCurrentPlaybackRequest);
      } else {
        audioPlayer.value.src = station.url;
        loadedUrl = station.url;
      }
    }
  }

  return { prepareStation };
}
