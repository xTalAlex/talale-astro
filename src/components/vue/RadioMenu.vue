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
        :aria-busy="isLoading"
        @click="open = !open"
      >
        <span
          v-if="isLoading"
          class="loading loading-bars loading-md transition-transform delay-200"
          :class="{ 'rotate-90': !open, 'rotate-0': open }"
          aria-hidden="true"
        />
        <IconRadioTower
          v-else
          class="h-6 w-6 stroke-current transition-transform delay-200"
          :class="{ 'rotate-90': !open, 'rotate-0': open }"
        />
      </div>
    </li>
    <li class="z-10">
      <div class="dropdown dropdown-left dropdown-hover">
        <div
          class="flex h-full w-full cursor-pointer items-center justify-center p-2"
          tabindex="0"
          :title="`Cambia radio: ${lastRadioStation?.name ?? ''}`"
        >
          <span class="relative flex size-6 items-center justify-center">
            <template v-if="lastRadioStation?.imgSrc">
              <img
                :src="lastRadioStation.imgSrc"
                alt=""
                width="32"
                height="32"
                decoding="async"
                class="absolute -inset-1 size-8 max-w-none rounded-md object-cover"
              />
              <span
                class="badge badge-neutral badge-xs absolute -right-2 -bottom-2 size-4 p-0"
              >
                <IconPlaylist class="size-3 stroke-current" />
              </span>
            </template>
            <IconPlaylist v-else class="size-full stroke-current" />
          </span>
        </div>
        <ul
          tabindex="0"
          class="menu dropdown-content rounded-box bg-base-200 -mt-12 -mr-1 w-52 text-sm font-semibold shadow-xl"
        >
          <li v-for="(station, index) in stations" :key="index">
            <button
              type="button"
              :class="{ 'bg-base-300': lastRadioStation.name == station.name }"
              @click="changeStation(station)"
            >
              <img
                class="h-8 w-8"
                :src="station.imgSrc"
                alt=""
                width="32"
                height="32"
                decoding="async"
              />{{ station.name }}
            </button>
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
            <IconPlay
              class="h-6 w-6 stroke-current"
              :class="{ hidden: isPlaying || isLoading }"
            />
            <IconPause
              class="h-6 w-6 stroke-current"
              :class="{ hidden: !isPlaying && !isLoading }"
            />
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
import { ref } from "vue";

import { stations } from "@src/data/radioStations";
import { useRadioPlayer } from "@src/lib/radio/useRadioPlayer";

import IconPause from "~icons/pixelarticons/pause";
import IconPlay from "~icons/pixelarticons/play";
import IconPlaylist from "~icons/pixelarticons/playlist";
import IconRadioTower from "~icons/pixelarticons/radio-tower";

const {
  lastRadioStation,
  radioPlayer,
  volume,
  isPlaying,
  isLoading,
  changeStation,
  toggle,
  setVolume,
} = useRadioPlayer();

let open = ref(false);
</script>
