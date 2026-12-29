import { vi } from "vitest";

/**
 * Restores real timers, restores spies, resets all mocks, unstubs globals
 * and environment values, and clears the DOM body and browser history when
 * a DOM is available. Does not clear localStorage or sessionStorage; tests
 * that use real storage must clear it explicitly.
 */
export function resetTestEnvironment() {
  vi.useRealTimers();
  vi.restoreAllMocks();
  vi.resetAllMocks();
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();

  if (typeof document !== "undefined") {
    document.body.replaceChildren();
    window.history.replaceState({}, "", "/");
  }
}
