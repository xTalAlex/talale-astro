<template>
  <ul
    class="group menu glass rounded-box fixed top-10 z-30 p-1 transition-transform delay-200 ease-in-out"
    :class="{
      'right-1 translate-x-0 translate-y-10 rotate-0': open,
      '-right-1 translate-x-16 -rotate-90': !open,
    }"
  >
    <li>
      <div
        class="flex items-center justify-center p-2"
        :class="{ 'text-accent': isPlaying }"
        @click="open = !open"
      >
        <svg
          class="h-6 w-6 stroke-current transition-transform delay-200"
          :class="{ 'rotate-90': !open, 'rotate-0': open }"
          xmlns="http://www.w3.org/2000/svg"
          viewBox="0 0 24 24"
        >
          <path
            fill="currentColor"
            d="M22 2h-2v2h2v12h-2v2h2v-2h2V4h-2V2ZM2 4H0v12h2v2h2v-2H2V4Zm0 0V2h2v2H2Zm4 2H4v8h2V6Zm0 0V4h2v2H6Zm4 0h4v2h-4V6Zm0 6H8V8h2v4Zm4 0h-4v2H8v4H6v4h2v-4h2v-4h4v4h2v4h2v-4h-2v-4h-2v-2Zm0 0h2V8h-2v4Zm6-6h-2V4h-2v2h2v8h2V6Z"
          />
        </svg>
      </div>
    </li>
    <li class="z-10">
      <div class="dropdown dropdown-left dropdown-hover">
        <div
          class="flex h-full w-full cursor-pointer items-center justify-center p-2"
          tabindex="0"
        >
          <svg
            class="h-6 w-6 stroke-current"
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 24 24"
          >
            <path
              fill="currentColor"
              d="M10 13h6V5h6v4h-4v10h-8v-6zm2 2v2h4v-2h-4zM2 17h6v2H2v-2zm6-4H2v2h6v-2zM2 9h12v2H2V9zm12-4H2v2h12V5z"
            />
          </svg>
        </div>
        <ul
          tabindex="0"
          class="menu dropdown-content rounded-box bg-base-200 -mt-12 -mr-1 w-52 text-sm font-semibold shadow-xl"
        >
          <li v-for="(station, index) in stations" :key="index">
            <a
              :class="{ 'bg-base-300': lastRadioStation.name == station.name }"
              @click="changeStation(station)"
            >
              <img
                class="h-8 w-8"
                :src="station.imgSrc"
                alt=""
                width="32"
                height="32"
                loading="lazy"
                decoding="async"
              />{{ station.name }}
            </a>
          </li>
        </ul>
      </div>
    </li>
    <li class="z-0">
      <div class="dropdown dropdown-left dropdown-hover">
        <div
          class="flex h-full w-full cursor-pointer items-center justify-center p-2"
          @click="toggle"
        >
          <div>
            <!-- Play -->
            <svg
              class="h-6 w-6 stroke-current"
              :class="{ hidden: isPlaying }"
              xmlns="http://www.w3.org/2000/svg"
              viewBox="0 0 24 24"
            >
              <path
                fill="currentColor"
                d="M10 20H8V4h2v2h2v3h2v2h2v2h-2v2h-2v3h-2v2z"
              />
            </svg>
            <!-- Pause -->
            <svg
              class="h-6 w-6 stroke-current"
              :class="{ hidden: !isPlaying }"
              xmlns="http://www.w3.org/2000/svg"
              viewBox="0 0 24 24"
            >
              <path fill="currentColor" d="M10 4H5v16h5V4zm9 0h-5v16h5V4z" />
            </svg>
          </div>
        </div>
        <ul
          tabindex="0"
          class="menu dropdown-content rounded-box bg-base-200 mt-1 -mr-1 w-52 shadow-xl"
        >
          <li>
            <div>
              <input
                v-model="volume"
                class="range range-xs"
                type="range"
                min="0"
                max="100"
                @change="setVolume"
              />
            </div>
          </li>
        </ul>
      </div>
    </li>
  </ul>
  <audio ref="radioPlayer" class="hidden" src=""></audio>
</template>

<script setup>
import { ref, computed, onMounted } from "vue";

import { stations } from "@src/data/radioStations";
import { useStorage } from "@src/lib/useStorage";

const lastRadioStation = useStorage("lastRadioStation", stations[0]);

let open = ref(false);
let hls = null;
let loadedUrl = null;
let playbackRequest = 0;
let volume = ref(null);
let isPlaying = ref(false);
let supportsMediaSession = ref(false);

const radioPlayer = ref(null);

const stationIndex = computed(() => {
  let index = stations.map((s) => s.name).indexOf(lastRadioStation.value?.name);
  return index >= 0 ? index : 0;
});

function isHlsUrl(url) {
  return url.includes(".m3u8");
}

async function prepareStation(station, request) {
  if (request === playbackRequest && loadedUrl !== station.url) {
    if (isHlsUrl(station.url)) {
      const { default: Hls } = await import("hls.js");
      if (request === playbackRequest) {
        if (Hls.isSupported()) {
          if (!hls) hls = new Hls();
          hls.loadSource(station.url);
          hls.attachMedia(radioPlayer.value);
        } else if (
          radioPlayer.value.canPlayType("application/vnd.apple.mpegurl")
        ) {
          radioPlayer.value.src = station.url;
        }
        loadedUrl = station.url;
      }
    } else {
      radioPlayer.value.src = station.url;
      loadedUrl = station.url;
    }
  }
}

async function play() {
  const station = lastRadioStation.value;
  const request = ++playbackRequest;
  await prepareStation(station, request);
  if (request === playbackRequest && radioPlayer.value.paused) {
    radioPlayer.value
      .play()
      .then(() => {
        if (request === playbackRequest) {
          isPlaying.value = true;
          lastRadioStation.value.isPlaying = true;
          navigator.mediaSession.playbackState = "playing";
          trackGoogleEvent();
        }
      })
      .catch((error) => {
        if (request === playbackRequest) {
          console.debug("Radio playback failed", error);
          radioPlayer.value.pause();
          isPlaying.value = false;
          lastRadioStation.value.isPlaying = false;
        }
      });
  }
}

function changeStation(station, startPlaying = true) {
  pause();
  lastRadioStation.value = station;

  if (supportsMediaSession.value) {
    navigator.mediaSession.metadata = new MediaMetadata({
      title: lastRadioStation.value.name,
      artist: "talale.it",
      artwork: [
        {
          src: lastRadioStation.value.imgSrc,
        },
      ],
    });
    navigator.mediaSession.playbackState = "paused";
  }

  setVolume();
  if (startPlaying) void play();
}

function previousStation() {
  changeStation(
    stations[
      (stationIndex.value - (1 % stations.length) + stations.length) %
        stations.length
    ],
    isPlaying.value,
  );
}

function nextStation() {
  changeStation(
    stations[(stationIndex.value + 1) % stations.length],
    isPlaying.value,
  );
}

function pause() {
  playbackRequest++;
  if (!radioPlayer.value.paused) {
    radioPlayer.value.pause();
    isPlaying.value = false;
    lastRadioStation.value.isPlaying = false;
    navigator.mediaSession.playbackState = "paused";
  }
}

function stop() {
  playbackRequest++;
  if (!radioPlayer.value.paused) {
    radioPlayer.value.pause();
    isPlaying.value = false;
    lastRadioStation.value.isPlaying = false;
    navigator.mediaSession.playbackState = "none";
  }
}

function toggle() {
  radioPlayer.value.paused ? void play() : pause();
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
  supportsMediaSession.value = "mediaSession" in navigator;
  volume.value = lastRadioStation.value?.volume
    ? lastRadioStation.value.volume * 100
    : 100;
  changeStation(lastRadioStation.value, false);

  if (supportsMediaSession.value) {
    navigator.mediaSession.setActionHandler("play", function () {
      void play();
    });
    navigator.mediaSession.setActionHandler("pause", function () {
      pause();
    });
    navigator.mediaSession.setActionHandler("stop", () => {
      stop();
    });
    navigator.mediaSession.setActionHandler("seekbackward", () => {
      previousStation();
    });
    navigator.mediaSession.setActionHandler("seekforward", () => {
      nextStation();
    });
    navigator.mediaSession.setActionHandler("previoustrack", () => {
      previousStation();
    });
    navigator.mediaSession.setActionHandler("nexttrack", () => {
      nextStation();
    });
  }
});
</script>
