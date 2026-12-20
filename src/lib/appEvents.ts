/**
 * Typed catalog of events exchanged between islands and third-party scripts.
 *
 * State shared between components should live in nanostores (see
 * `uiStore.ts`, `authStore.js`, `wishlistStore.js`). This module is only for
 * one-off commands and for events emitted by inline third-party adapters,
 * whose event names must match the strings used in those scripts.
 */
export interface AppEvents {
  quickSearch: string;
  refreshRanking: undefined;
  videoRecorded: {
    shareUrl: string;
    thumbnailUrl?: string;
    embedUrl?: string;
  };
  tawktoLoaded: undefined;
}

type EventDetail<K extends keyof AppEvents> = AppEvents[K];
type EventArgs<K extends keyof AppEvents> =
  EventDetail<K> extends undefined ? [] : [detail: EventDetail<K>];

export function emitAppEvent<K extends keyof AppEvents>(
  type: K,
  ...args: EventArgs<K>
): void {
  const detail = args[0] as EventDetail<K> | undefined;
  if (detail === undefined) {
    document.dispatchEvent(new Event(type));
  } else {
    document.dispatchEvent(new CustomEvent(type, { detail }));
  }
}

export function onAppEvent<K extends keyof AppEvents>(
  type: K,
  handler: (detail: EventDetail<K>) => void,
  options?: AddEventListenerOptions,
): () => void {
  const listener = (event: Event) => {
    handler((event as CustomEvent<EventDetail<K>>).detail);
  };
  document.addEventListener(type, listener, options);
  return () => document.removeEventListener(type, listener, options);
}
