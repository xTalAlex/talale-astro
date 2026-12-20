import { atom } from "nanostores";

import { isLogged } from "@src/lib/authStore";

export const loginModalOpen = atom(false);

export function openLoginModal() {
  if (!isLogged.get()) {
    loginModalOpen.set(true);
  }
}

export function closeLoginModal() {
  loginModalOpen.set(false);
}
