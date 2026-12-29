// @vitest-environment happy-dom
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { nextTick } from "vue";

import WishList from "@src/components/vue/WishList.vue";
import { onAppEvent } from "@src/lib/appEvents";
import { addWishlistItem, wishlist } from "@src/lib/wishlistStore";

import { mountVueComponent } from "../../support/renderVue";
import { stubLocalStorage } from "../../support/storage";
import { catalog } from "../fixtures/catalog";

describe("wishlist", () => {
  let app: Awaited<ReturnType<typeof mountVueComponent>>;

  const mountWishList = () => mountVueComponent(WishList, { catalog });

  beforeEach(async () => {
    stubLocalStorage();
    wishlist.set({ items: [], updatedAt: null });
    app = await mountWishList();
  });

  afterEach(() => {
    app.unmount();
    wishlist.set({ items: [], updatedAt: null });
  });

  it("renders wishlisted games in the carousel and removes them", async () => {
    addWishlistItem(catalog[0]);
    await nextTick();

    const item = document.getElementById("wishlistedgame-1");
    expect(item).not.toBeNull();

    (item?.querySelector("button") as HTMLButtonElement).click();
    await nextTick();

    expect(wishlist.get().items).toEqual([]);
    expect(document.getElementById("wishlistedgame-1")).toBeNull();
  });

  it("emits quickSearch when a wishlisted game is clicked", async () => {
    const handler = vi.fn();
    const stopListening = onAppEvent("quickSearch", handler);

    addWishlistItem(catalog[0]);
    await nextTick();

    const image = document.querySelector(
      "#wishlistedgame-1 img",
    ) as HTMLImageElement;
    image.click();

    expect(handler).toHaveBeenCalledWith("game-1");
    stopListening();
  });
});
