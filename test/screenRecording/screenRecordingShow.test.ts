// @vitest-environment happy-dom
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { nextTick } from "vue";

import ScreenRecordingShow from "@src/components/vue/screenRecording/ScreenRecordingShow.vue";
import {
  clearAuthenticatedUser,
  isAuthLoading,
  setAuthenticatedUser,
} from "@src/lib/authStore";
import { loginModalOpen } from "@src/lib/loginModalStore";
import { clearNotification, notification } from "@src/lib/notificationStore";

import { findButton, flushPromises } from "../support/dom";
import { mountVueComponent } from "../support/renderVue";

import { publicRecording, recordingUser } from "./fixtures/recording";
import { setupScreenRecorderHookMock } from "./mocks/useScreenRecorder";

vi.mock(
  "@src/lib/screenRecording/useScreenRecorder",
  async () =>
    (await import("./mocks/useScreenRecorder")).useScreenRecorderModule,
);

const recording = {
  ...publicRecording,
  owner: {
    id: recordingUser.id,
    name: recordingUser.name,
    image: recordingUser.image,
  },
};

const getCopyButton = () =>
  document.getElementById("copy-button") as HTMLButtonElement;
const getLoginButton = () =>
  document.getElementById("login-button") as HTMLButtonElement;
const getRecordingsLink = () =>
  document.getElementById("recordings-link") as HTMLAnchorElement;

describe("screen recording show", () => {
  let app: Awaited<ReturnType<typeof mountVueComponent>> | undefined;
  let writeText: ReturnType<typeof vi.fn>;

  const mountContent = async (isAuthenticated = false) => {
    app = await mountVueComponent(ScreenRecordingShow, {
      recording,
      isAuthenticated,
    });
    await nextTick();
  };

  beforeEach(() => {
    setupScreenRecorderHookMock();
    clearAuthenticatedUser();
    isAuthLoading.set(false);
    loginModalOpen.set(false);
    clearNotification();
    writeText = vi.fn().mockResolvedValue(undefined);
    vi.stubGlobal("navigator", { clipboard: { writeText } });
  });

  afterEach(() => {
    app?.unmount();
    app = undefined;
    clearAuthenticatedUser();
    isAuthLoading.set(true);
    loginModalOpen.set(false);
    clearNotification();
  });

  it("renders the public recording and anonymous controls", async () => {
    await mountContent();

    expect(document.querySelector("h1")?.textContent?.trim()).toBe("Demo");
    expect(document.querySelector("video")?.getAttribute("src")).toBe(
      recording.url,
    );
    expect(getLoginButton().hidden).toBe(false);
    expect(getRecordingsLink().hidden).toBe(true);
  });

  it("uses the server auth prop while the session is loading", async () => {
    isAuthLoading.set(true);
    await mountContent(true);

    expect(getLoginButton().hidden).toBe(true);
    expect(getRecordingsLink().hidden).toBe(false);
  });

  it("renders the profile link for authenticated users", async () => {
    setAuthenticatedUser({ id: "user-1" });
    await mountContent(true);

    expect(getLoginButton().hidden).toBe(true);
    expect(getRecordingsLink().hidden).toBe(false);
    expect(getRecordingsLink().getAttribute("href")).toBe(
      "/profile/?tab=registrazioni",
    );
  });

  it("opens the login modal from the login button", async () => {
    await mountContent();
    findButton("Accedi").click();

    expect(loginModalOpen.get()).toBe(true);
  });

  it("copies the current page URL and notifies success", async () => {
    await mountContent();
    findButton("Copia link").click();
    await flushPromises();

    expect(notification.get()).toEqual({
      message: "Link copiato negli appunti",
      title: null,
      style: "success",
    });
    expect(writeText).toHaveBeenCalledWith(window.location.href);
  });

  it("notifies an error when copying fails", async () => {
    writeText.mockRejectedValueOnce(new Error("denied"));
    await mountContent();
    getCopyButton().click();
    await flushPromises();

    expect(notification.get()).toEqual({
      message: "Impossibile copiare il link",
      title: null,
      style: "error",
    });
  });

  it("toggles controls when auth state changes", async () => {
    await mountContent();
    setAuthenticatedUser({ id: "user-1" });
    await nextTick();
    expect(getLoginButton().hidden).toBe(true);
    expect(getRecordingsLink().hidden).toBe(false);

    clearAuthenticatedUser();
    await nextTick();
    expect(getLoginButton().hidden).toBe(false);
    expect(getRecordingsLink().hidden).toBe(true);
  });
});
