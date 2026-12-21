import { atom, map } from "nanostores";

import { userInfo, isLogged } from "./authStore";

export const isWishlistOpen = atom(false);

const fallbackWishlist = { items: [], updatedAt: null };

const getStoredWishlist = () => {
  const stored =
    typeof localStorage === "undefined"
      ? null
      : localStorage.getItem("wishlist");

  try {
    return stored ? JSON.parse(stored) : fallbackWishlist;
  } catch (error) {
    console.warn("Invalid wishlist in localStorage, resetting", error);
    return fallbackWishlist;
  }
};

export const wishlist = map(getStoredWishlist());

/**
 * @param {*} item Requires to have an id
 */
export function addWishlistItem(item) {
  let added = false;
  if (item.id && !wishlistContains(item)) {
    wishlist.get().items.push(item);
    wishlist.set(wishlist.get());
    wishlist.setKey("updatedAt", Date.now());
    localStorage.setItem("wishlist", JSON.stringify(wishlist.get()));
    saveWishlist();
    added = true;
  }
  return added;
}

export function removeWishlistItem(item) {
  let removed = false;
  if (wishlistContains(item)) {
    wishlist.setKey(
      "items",
      wishlist.get()["items"].filter((g) => g.id != item.id),
    );
    wishlist.setKey("updatedAt", Date.now());
    localStorage.setItem("wishlist", JSON.stringify(wishlist.get()));
    saveWishlist();
    removed = true;
  }
  return removed;
}

export function wishlistContains(item) {
  return wishlist.get()["items"].find((g) => g.id == item.id) != undefined;
}

/**
 * Load wishlist from DB, merging with localStorage
 */
export const loadWishlist = () => {
  const { id } = userInfo.get();

  return id
    ? fetch("/api/wishlist")
        .then((res) => res.json())
        .then(({ data: dbWishlist, error }) => {
          if (error) {
            console.error("Failed to load wishlist", error);
          } else {
            const localWishlist = wishlist.get();
            const dbUpdatedAt = dbWishlist?.updatedAt
              ? new Date(dbWishlist.updatedAt).getTime()
              : 0;
            const localUpdatedAt = localWishlist.updatedAt
              ? new Date(localWishlist.updatedAt).getTime()
              : 0;

            if (dbWishlist?.items?.length && dbUpdatedAt >= localUpdatedAt) {
              wishlist.set(dbWishlist);
              localStorage.setItem("wishlist", JSON.stringify(dbWishlist));
            } else {
              localStorage.setItem("wishlist", JSON.stringify(wishlist.get()));
              return saveWishlist();
            }
          }
        })
        .catch((error) => {
          console.error("Failed to load wishlist", error);
          localStorage.setItem("wishlist", JSON.stringify(wishlist.get()));
        })
    : Promise.resolve();
};

/**
 * Save wishlist to DB
 */
function saveWishlist() {
  return isLogged.get()
    ? fetch("/api/wishlist", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(wishlist.get()),
      }).catch((error) => {
        console.error("Failed to save wishlist", error);
      })
    : Promise.resolve();
}

isLogged.subscribe((logged) => {
  if (logged) {
    loadWishlist();
  }
});
