import type { RecorderSession } from "@talale/screen-recorder";
import { ref } from "vue";

/** Tracks pause state for the active recorder session. */
export function useRecorderPause(session: RecorderSession) {
  const isPaused = ref(false);

  function togglePause(): void {
    if (isPaused.value) {
      session.resume();
      isPaused.value = false;
    } else {
      session.pause();
      isPaused.value = true;
    }
  }

  return { isPaused, togglePause };
}
