// @vitest-environment happy-dom
import { beforeEach, describe, expect, it, vi } from "vitest";
import { nextTick } from "vue";

import ScreenRecorder from "@src/components/vue/screenRecording/ScreenRecorder.vue";

import { findButton } from "../../support/dom";
import { mountVueComponent } from "../../support/renderVue";
import { createRecorderSnapshot } from "../fixtures/recorder";
import { setupScreenRecorderHookMock } from "../mocks/useScreenRecorder";

vi.mock(
  "@src/lib/screenRecording/useScreenRecorder",
  async () =>
    (await import("../mocks/useScreenRecorder")).useScreenRecorderModule,
);

describe("ScreenRecorder", () => {
  let hook: ReturnType<typeof setupScreenRecorderHookMock>;

  beforeEach(() => {
    document.body.appendChild(document.createElement("main"));
    hook = setupScreenRecorderHookMock();
  });

  it("opens the launcher and loads microphones", async () => {
    await mountVueComponent(ScreenRecorder);
    findButton("Allega registrazione").click();
    await nextTick();

    expect(hook.actions.loadMicrophones).toHaveBeenCalledTimes(1);
    expect(document.body.textContent).toContain("Registrazione schermo");
  });

  it("disables the launcher with a tooltip when recording is unsupported", async () => {
    hook.snapshot.value = createRecorderSnapshot({
      recordingSupported: false,
    });
    await mountVueComponent(ScreenRecorder);
    const button = findButton("Allega registrazione");

    expect(button.disabled).toBe(true);
    expect(button.getAttribute("aria-label")).toBe(
      "La registrazione dello schermo non è supportata in questo browser.",
    );
    const tooltip = button.closest(".tooltip");
    expect(tooltip?.getAttribute("data-tip")).toBe(
      "La registrazione dello schermo non è supportata in questo browser.",
    );
  });

  it("closes the panel when start is cancelled", async () => {
    hook.actions.start.mockResolvedValueOnce(false);
    await mountVueComponent(ScreenRecorder);
    findButton("Allega registrazione").click();
    await nextTick();
    findButton("Avvia registrazione").click();
    await Promise.resolve();
    await nextTick();

    expect(hook.actions.start).toHaveBeenCalledTimes(1);
    expect(document.body.textContent).not.toContain("Registrazione schermo");
  });

  it("stays open and discards when an async error occurs while recording", async () => {
    await mountVueComponent(ScreenRecorder);
    findButton("Allega registrazione").click();
    await nextTick();
    hook.snapshot.value = createRecorderSnapshot({ status: "recording" });
    await nextTick();
    hook.snapshot.value = createRecorderSnapshot({
      status: "error",
      error: { code: "recording-failed", message: "boom" },
    });
    await nextTick();

    expect(hook.actions.discard).toHaveBeenCalledTimes(1);
    expect(document.body.textContent).toContain("Registrazione schermo");
  });
});
