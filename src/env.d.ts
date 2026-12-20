/// <reference path="../.astro/types.d.ts" />
/// <reference types="astro/client" />
/// <reference types="unplugin-icons/types/vue" />

// Global browser APIs extended by third-party scripts
interface Window {
  dataLayer?: Record<string, unknown>[];
  dataLayerPush?: (data: Record<string, unknown>) => void;
  notify?: (
    message: string,
    title?: string | null,
    style?: string | null,
  ) => void;
  Tawk_API?: Record<string, unknown>;
  Tawk_LoadStart?: Date;
  webkitAudioContext?: typeof AudioContext;
}
