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

describe("ScreenRecorder preview", () => {
  let hook: ReturnType<typeof setupScreenRecorderHookMock>;

  beforeEach(() => {
    document.body.appendChild(document.createElement("main"));
    hook = setupScreenRecorderHookMock();
  });

  it("binds microphone selection and mute actions", async () => {
    hook.snapshot.value.microphones = [{ deviceId: "mic-1", label: "USB Mic" }];
    await mountVueComponent(ScreenRecorder);
    findButton("Allega registrazione").click();
    await nextTick();
    const select = document.querySelector("select") as HTMLSelectElement;
    expect(select).not.toBeNull();
    select.value = "mic-1";
    select.dispatchEvent(new Event("change"));
    findButton("Disattiva microfono").click();

    expect(hook.actions.setSelectedMicrophoneId).toHaveBeenCalledWith("mic-1");
    expect(hook.actions.toggleMicrophoneMuted).toHaveBeenCalledTimes(1);
  });

  it("forwards save and delete from the stopped preview", async () => {
    hook.snapshot.value = createRecorderSnapshot({
      status: "stopped",
      previewUrl: "blob:preview",
    });
    await mountVueComponent(ScreenRecorder);
    findButton("Allega registrazione").click();
    await nextTick();
    expect(document.body.textContent).toContain("Salva & Copia");
    findButton("Salva & Copia").click();
    findButton("Elimina").click();

    expect(hook.uploadPreview).toHaveBeenCalledTimes(1);
    expect(hook.actions.discard).toHaveBeenCalledTimes(1);
  });

  it("auto-copies the uploaded link and closes from the preview", async () => {
    vi.useFakeTimers();
    const url = "https://storage.example/video.webm";
    const writeText = vi.fn(async () => undefined);
    const log = vi.spyOn(console, "log").mockImplementation(() => undefined);
    vi.stubGlobal("navigator", { clipboard: { writeText } });
    hook.snapshot.value = createRecorderSnapshot({
      status: "stopped",
      previewUrl: "blob:preview",
    });
    await mountVueComponent(ScreenRecorder);
    findButton("Allega registrazione").click();
    await nextTick();
    hook.upload.url = url;
    await nextTick();
    const copyButton = findButton("Copia link");

    expect(log).toHaveBeenCalledWith(url);
    expect(writeText).toHaveBeenCalledWith(url);
    expect(document.body.textContent).toContain("Link copiato!");
    expect(
      copyButton.querySelector(".swap")?.classList.contains("swap-active"),
    ).toBe(true);
    expect(copyButton.classList.contains("btn-success")).toBe(true);
    vi.advanceTimersByTime(2000);
    await nextTick();
    expect(
      copyButton.querySelector(".swap")?.classList.contains("swap-active"),
    ).toBe(false);
    expect(copyButton.classList.contains("btn-primary")).toBe(true);
    copyButton.click();
    expect(writeText).toHaveBeenCalledTimes(2);
    findButton("Chiudi").click();
    await nextTick();

    expect(hook.actions.discard).toHaveBeenCalledTimes(1);
    expect(document.body.textContent).not.toContain("Registrazione schermo");
  });
});
