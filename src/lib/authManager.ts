import { isAuthLoading, refreshSession } from "@src/lib/authStore";

export function initAuthManager() {
  isAuthLoading.set(true);
  refreshSession().finally(() => {
    isAuthLoading.set(false);
  });
}
