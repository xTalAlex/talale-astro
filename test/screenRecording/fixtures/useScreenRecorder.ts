import { defineComponent, nextTick } from "vue";

import { useScreenRecorder } from "@src/lib/screenRecording/useScreenRecorder";

import { mountVueComponent } from "../../support/renderVue";

export async function mountUseScreenRecorder() {
  let recorder: ReturnType<typeof useScreenRecorder> | null = null;
  const Harness = defineComponent({
    setup() {
      recorder = useScreenRecorder();
      return () => null;
    },
  });

  const app = await mountVueComponent(Harness);
  await nextTick();
  return {
    app,
    recorder: recorder as unknown as ReturnType<typeof useScreenRecorder>,
  };
}
