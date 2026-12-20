<template>
  <div>
    <div
      v-if="items.length"
      class="carousel carousel-start rounded-box bg-neutral mt-12 w-full space-x-4 overflow-y-visible p-4"
    >
      <div
        v-for="item in items"
        :id="slideId(item.id)"
        :key="item.name"
        class="carousel-item relative first:pl-4"
      >
        <img
          :src="item.imgSrc"
          :alt="item.name"
          class="rounded-box cursor-pointer"
          @click="searchGame(item.id)"
        />
        <button
          class="btn glass btn-xs absolute -top-1 -right-1 z-10 uppercase"
          @click="removeWishlistItem(item)"
        >
          &times;
        </button>
      </div>
    </div>
  </div>
</template>

<script setup>
import { useStore } from "@nanostores/vue";
import { computed, onMounted } from "vue";

import { emitAppEvent } from "@src/lib/appEvents";
import { fromReleaseDate, toReleaseDate } from "@src/lib/utils";
import { wishlist, removeWishlistItem } from "@src/lib/wishlistStore";

const $wishlist = useStore(wishlist);
//const $isWishlistOpen = useStore(isWishlistOpen);

const items = computed(() => {
  return Object.values($wishlist.value["items"]);
});

function slideId(gameId) {
  return "wishlisted" + gameId;
}

function searchGame(slug) {
  emitAppEvent("quickSearch", slug);
}

function removeOutdatedGames() {
  items.value.forEach((item) =>
    !item.releaseDate ||
    item.releaseDate < Math.floor(fromReleaseDate / 1000) ||
    item.releaseDate > Math.floor(toReleaseDate / 1000)
      ? removeWishlistItem(item)
      : null,
  );
}

onMounted(() => {
  removeOutdatedGames();
});
</script>
