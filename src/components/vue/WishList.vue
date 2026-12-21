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
          loading="lazy"
          decoding="async"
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
import { computed, onMounted, onUnmounted, watch } from "vue";

import { emitAppEvent } from "@src/lib/appEvents";
import { fromReleaseDate, toReleaseDate } from "@src/lib/utils";
import {
  addWishlistItem,
  wishlist,
  wishlistContains,
  removeWishlistItem,
} from "@src/lib/wishlistStore";

const props = defineProps({
  catalog: {
    type: Array,
    required: true,
  },
});

const $wishlist = useStore(wishlist);
//const $isWishlistOpen = useStore(isWishlistOpen);

const items = computed(() => {
  return Object.values($wishlist.value["items"]);
});

const catalogById = computed(() => {
  const map = new Map();
  props.catalog.forEach((item) => {
    map.set(item.id, item);
  });
  return map;
});

function slideId(gameId) {
  return "wishlisted" + gameId;
}

function searchGame(slug) {
  emitAppEvent("quickSearch", slug);
}

function clearOutdatedGames() {
  items.value.forEach((item) =>
    !item.releaseDate ||
    item.releaseDate < Math.floor(fromReleaseDate / 1000) ||
    item.releaseDate > Math.floor(toReleaseDate / 1000)
      ? removeWishlistItem(item)
      : null,
  );
}

function getCatalogItem(button) {
  const id = button.getAttribute("data-wishlist-id");
  let item = null;
  if (id) {
    item = catalogById.value.get(id) ?? null;
  }
  return item;
}

function updateButton(button, isWishlisted) {
  button.textContent = isWishlisted ? "-" : "+";
  button.setAttribute("aria-pressed", String(isWishlisted));
  button.setAttribute(
    "aria-label",
    isWishlisted ? "Rimuovi dalla wishlist" : "Aggiungi alla wishlist",
  );

  const tooltip = button.closest(".tooltip");
  if (tooltip) {
    tooltip.setAttribute("data-tip", isWishlisted ? "Rimuovi" : "Salva");
  }
}

function syncButtons() {
  document.querySelectorAll("[data-wishlist-id]").forEach((element) => {
    if (element instanceof HTMLButtonElement) {
      const item = getCatalogItem(element);
      if (item) {
        updateButton(element, wishlistContains(item));
      }
    }
  });
}

function handleClick(event) {
  const target =
    event.target instanceof Element
      ? event.target.closest("[data-wishlist-id]")
      : null;

  if (target instanceof HTMLButtonElement) {
    const item = getCatalogItem(target);
    if (item) {
      if (wishlistContains(item)) {
        removeWishlistItem(item);
      } else {
        addWishlistItem(item);
      }
    }
  }
}

onMounted(() => {
  clearOutdatedGames();
  syncButtons();
  document.addEventListener("click", handleClick);
});

onUnmounted(() => {
  document.removeEventListener("click", handleClick);
});

watch($wishlist, syncButtons);
</script>
