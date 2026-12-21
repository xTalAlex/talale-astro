import { computed, onMounted, ref } from "vue";

import { stations } from "@src/data/radioStations";
import { useStorage } from "@src/lib/useStorage";

import { createRadioMediaSession } from "./radioMediaSession";
import { createRadioStream } from "./radioStream";

export function useRadioPlayer() {
  const lastRadioStation = useStorage("lastRadioStation", { ...stations[0] });
  const volume = ref(null);
  const isLoading = ref(false);
  const radioPlayer = ref(null);
  const radioMediaSession = createRadioMediaSession();
  const radioStream = createRadioStream(radioPlayer);
  let playbackRequestId = 0;

  const isPlaying = computed(() => Boolean(lastRadioStation.value?.isPlaying));
  const stationIndex = computed(() => {
    const index = stations.findIndex(
      (station) => station.name === lastRadioStation.value?.name,
    );
    return Math.max(index, 0);
  });

  function syncPlaybackState(playing, playbackState) {
    lastRadioStation.value.isPlaying = playing;
    if (playbackState) radioMediaSession.setPlaybackState(playbackState);
  }

  async function play() {
    const station = lastRadioStation.value;
    const requestId = ++playbackRequestId;
    const isCurrentRequest = () => requestId === playbackRequestId;
    isLoading.value = true;

    try {
      await radioStream.prepareStation(station, isCurrentRequest);
      if (isCurrentRequest() && radioPlayer.value.paused) {
        await radioPlayer.value.play();
        if (isCurrentRequest()) {
          syncPlaybackState(true, "playing");
          trackGoogleEvent();
        }
      }
    } catch (error) {
      if (isCurrentRequest()) {
        console.debug("Radio playback failed", error);
        radioPlayer.value.pause();
        syncPlaybackState(false);
      }
    } finally {
      if (isCurrentRequest()) isLoading.value = false;
    }
  }

  function changeStation(station, startPlaying = true) {
    stopPlayback("paused");
    lastRadioStation.value = { ...station, isPlaying: false };
    radioMediaSession.updateMetadata(lastRadioStation.value);
    radioMediaSession.setPlaybackState("paused");
    setVolume();
    if (startPlaying) void play();
  }

  function stepStation(step) {
    const index =
      (stationIndex.value + step + stations.length) % stations.length;
    changeStation(stations[index], isPlaying.value);
  }

  function stopPlayback(playbackState) {
    playbackRequestId++;
    isLoading.value = false;
    if (!radioPlayer.value.paused) {
      radioPlayer.value.pause();
      syncPlaybackState(false, playbackState);
    }
  }

  function toggle() {
    if (isLoading.value || !radioPlayer.value.paused) {
      stopPlayback("paused");
    } else {
      void play();
    }
  }

  function setVolume() {
    radioPlayer.value.volume = volume.value / 100;
    lastRadioStation.value.volume = volume.value / 100;
  }

  function trackGoogleEvent() {
    window.dataLayerPush?.({
      event: "radio_play",
      radio_name: lastRadioStation.value?.name,
    });
  }

  onMounted(() => {
    radioMediaSession.setup({
      play,
      pause: () => stopPlayback("paused"),
      stop: () => stopPlayback("none"),
      previousStation: () => stepStation(-1),
      nextStation: () => stepStation(1),
    });
    volume.value = lastRadioStation.value?.volume
      ? lastRadioStation.value.volume * 100
      : 100;
    changeStation(
      lastRadioStation.value,
      lastRadioStation.value.isPlaying ?? false,
    );
  });

  return {
    lastRadioStation,
    radioPlayer,
    volume,
    isPlaying,
    isLoading,
    changeStation,
    toggle,
    setVolume,
  };
}
