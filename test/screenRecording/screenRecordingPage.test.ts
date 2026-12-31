// @vitest-environment node
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import ScreenRecordingContent from "@src/components/partials/screen-recordings/ScreenRecordingContent.astro";
import {
  clearAuthenticatedUser,
  isAuthLoading,
  setAuthenticatedUser,
} from "@src/lib/authStore";
import { loginModalOpen } from "@src/lib/loginModalStore";
import { clearNotification, notification } from "@src/lib/notificationStore";
import { initScreenRecordingPage } from "@src/scripts/screenRecordingPage";

import { renderAstroComponentToBody } from "../support/renderAstro";

import { publicRecording, recordingUser } from "./fixtures/recording";

const recording = {
  ...publicRecording,
  owner: {
    id: recordingUser.id,
    name: recordingUser.name,
    image: recordingUser.image,
  },
};

const renderPage = async (isAuthenticated = false) => {
  await renderAstroComponentToBody(
    ScreenRecordingContent,
    { recording, isAuthenticated },
    { vue: true },
  );
};

const getCopyButton = () =>
  document.getElementById("copy-button") as HTMLButtonElement;
const getLoginButton = () =>
  document.getElementById("login-button") as HTMLButtonElement;
const getRecordingsLink = () =>
  document.getElementById("recordings-link") as HTMLAnchorElement;

describe("screen recording page", () => {
  let page: ReturnType<typeof initScreenRecordingPage> | undefined;
  let writeText: ReturnType<typeof vi.fn>;

  beforeEach(async () => {
    await renderPage();
    clearAuthenticatedUser();
    isAuthLoading.set(false);
    loginModalOpen.set(false);
    clearNotification();
    writeText = vi.fn().mockResolvedValue(undefined);
    vi.stubGlobal("navigator", { clipboard: { writeText } });
    page = initScreenRecordingPage();
  });

  afterEach(() => {
    page?.destroy();
    page = undefined;
    clearAuthenticatedUser();
    isAuthLoading.set(true);
    loginModalOpen.set(false);
    clearNotification();
  });

  it("renders the public recording and anonymous controls", () => {
    expect(document.querySelector("h1")?.textContent).toBe("Demo");
    expect(document.querySelector("video")?.getAttribute("src")).toBe(
      recording.url,
    );
    expect(getLoginButton().hidden).toBe(false);
    expect(getRecordingsLink().hidden).toBe(true);
  });

  it("renders the profile link for authenticated users", async () => {
    await renderPage(true);

    expect(getLoginButton().hidden).toBe(true);
    expect(getRecordingsLink().hidden).toBe(false);
    expect(getRecordingsLink().getAttribute("href")).toBe(
      "/profile/?tab=registrazioni",
    );
  });

  it("opens the login modal from the login button", () => {
    getLoginButton().click();

    expect(loginModalOpen.get()).toBe(true);
  });

  it("copies the current page URL and notifies success", async () => {
    getCopyButton().click();

    await vi.waitFor(() =>
      expect(notification.get()).toEqual({
        message: "Link copiato negli appunti",
        title: null,
        style: "success",
      }),
    );
    expect(writeText).toHaveBeenCalledWith(window.location.href);
  });

  it("notifies an error when copying fails", async () => {
    writeText.mockRejectedValueOnce(new Error("denied"));
    getCopyButton().click();

    await vi.waitFor(() =>
      expect(notification.get()).toEqual({
        message: "Impossibile copiare il link",
        title: null,
        style: "error",
      }),
    );
  });

  it("toggles controls when auth state changes", () => {
    setAuthenticatedUser({ id: "user-1" });
    expect(getLoginButton().hidden).toBe(true);
    expect(getRecordingsLink().hidden).toBe(false);

    clearAuthenticatedUser();
    expect(getLoginButton().hidden).toBe(false);
    expect(getRecordingsLink().hidden).toBe(true);
  });

  it("stops handling events after destroy", () => {
    page?.destroy();
    page = undefined;
    getLoginButton().click();

    expect(loginModalOpen.get()).toBe(false);
  });
});
