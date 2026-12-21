import { isAuthLoading, refreshSession } from "@src/lib/authStore";

export function initAuthManager() {
  const controller = new AbortController();
  const { signal } = controller;

  isAuthLoading.set(true);
  refreshSession(signal).finally(() => {
    if (!signal.aborted) {
      isAuthLoading.set(false);
    }
  });

  return {
    destroy() {
      controller.abort();
    },
  };
}
