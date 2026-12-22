import { listMicrophones, type RecorderSession } from "@talale/screen-recorder";
import { ref, watch } from "vue";

/** Microphone device option shown in the recorder setup. */
export interface MicrophoneOption {
  deviceId: string;
  label: string;
}

/** Manages microphone selection and mute state for a recorder session. */
export function useRecorderMicrophone(session: RecorderSession) {
  const microphones = ref<MicrophoneOption[]>([]);
  const selectedMicrophoneId = ref("");
  const microphoneMuted = ref(false);

  /** Loads the available microphones for the setup select. */
  async function loadMicrophones(): Promise<void> {
    try {
      microphones.value = await listMicrophones({
        defaultLabelPrefix: "Microfono",
      });
    } catch (error) {
      console.error("Failed to list microphones", error);
      microphones.value = [];
    }
  }

  /** Toggles the microphone mute state. */
  function toggleMicrophoneMuted(): void {
    microphoneMuted.value = !microphoneMuted.value;
  }

  watch(microphoneMuted, (muted) => {
    session.setMicrophoneMuted(muted);
  });

  return {
    microphones,
    selectedMicrophoneId,
    microphoneMuted,
    loadMicrophones,
    toggleMicrophoneMuted,
  };
}
