// @vitest-environment happy-dom
import { beforeEach, describe, expect, it, vi } from "vitest";
import { nextTick, reactive, ref } from "vue";
import type { Ref } from "vue";

import ScreenRecorder from "@src/components/vue/screenRecording/ScreenRecorder.vue";

import { cleanupAfterEach, mountVueComponent } from "./helpers";

const mocks = vi.hoisted(() => ({ useScreenRecorder: vi.fn() }));
vi.mock("@src/lib/screenRecording/useScreenRecorder", () => mocks);
cleanupAfterEach();

function baseSnapshot(
  overrides: Record<string, unknown> = {},
): Record<string, unknown> {
  return {
    status: "idle",
    recordingSupported: true,
    elapsedMs: 0,
    microphoneMuted: false,
    selectedMicrophoneId: "",
    microphones: [],
    microphonesLoading: false,
    microphonesError: null,
    result: null,
    previewUrl: null,
    error: null,
    ...overrides,
  };
}

function findButton(label: string): HTMLButtonElement {
  const button = [...document.querySelectorAll("button")].find(
    (candidate) =>
      candidate.getAttribute("aria-label") === label ||
      candidate.textContent?.includes(label),
  );
  expect(button).toBeDefined();
  return button as HTMLButtonElement;
}

describe("ScreenRecorder", () => {
  let snapshot: Ref<Record<string, unknown>>;
  let actions: Record<string, ReturnType<typeof vi.fn>>;

  beforeEach(() => {
    document.body.appendChild(document.createElement("main"));
    snapshot = ref(baseSnapshot());
    actions = {
      loadMicrophones: vi.fn(),
      start: vi.fn(async () => true),
      stop: vi.fn(),
      togglePause: vi.fn(),
      setSelectedMicrophoneId: vi.fn(),
      toggleMicrophoneMuted: vi.fn(),
      discard: vi.fn(),
    };
    mocks.useScreenRecorder.mockReturnValue({
      snapshot,
      upload: reactive({
        uploading: false,
        percent: 0,
        error: "",
      }),
      uploadPreview: vi.fn(async () => false),
      ...actions,
    });
  });

  it("opens the launcher and loads microphones", async () => {
    await mountVueComponent(ScreenRecorder);
    findButton("Allega registrazione").click();
    await nextTick();
    expect(actions.loadMicrophones).toHaveBeenCalledTimes(1);
    expect(document.body.textContent).toContain("Registrazione schermo");
  });

  it("disables the launcher with a tooltip when recording is unsupported", async () => {
    snapshot.value = baseSnapshot({ recordingSupported: false });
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
    actions.start.mockResolvedValueOnce(false);
    await mountVueComponent(ScreenRecorder);
    findButton("Allega registrazione").click();
    await nextTick();
    findButton("Avvia registrazione").click();
    await Promise.resolve();
    await nextTick();
    expect(actions.start).toHaveBeenCalledTimes(1);
    expect(document.body.textContent).not.toContain("Registrazione schermo");
  });

  it("stays open and discards when an async error occurs while recording", async () => {
    await mountVueComponent(ScreenRecorder);
    findButton("Allega registrazione").click();
    await nextTick();
    snapshot.value = baseSnapshot({ status: "recording" });
    await nextTick();
    snapshot.value = baseSnapshot({
      status: "error",
      error: { code: "recording-failed", message: "boom" },
    });
    await nextTick();
    expect(actions.discard).toHaveBeenCalledTimes(1);
    expect(document.body.textContent).toContain("Registrazione schermo");
  });

  it("binds microphone selection and mute actions", async () => {
    snapshot.value.microphones = [{ deviceId: "mic-1", label: "USB Mic" }];
    await mountVueComponent(ScreenRecorder);
    findButton("Allega registrazione").click();
    await nextTick();
    const select = document.querySelector("select") as HTMLSelectElement;
    expect(select).not.toBeNull();
    select.value = "mic-1";
    select.dispatchEvent(new Event("change"));
    findButton("Disattiva microfono").click();
    expect(actions.setSelectedMicrophoneId).toHaveBeenCalledWith("mic-1");
    expect(actions.toggleMicrophoneMuted).toHaveBeenCalledTimes(1);
  });
});
