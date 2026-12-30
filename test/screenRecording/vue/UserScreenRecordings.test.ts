// @vitest-environment happy-dom
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { nextTick } from "vue";

import UserScreenRecordings from "@src/components/vue/profile/UserScreenRecordings.vue";
import { emitAppEvent } from "@src/lib/appEvents";
import {
  clearAuthenticatedUser,
  setAuthenticatedUser,
} from "@src/lib/authStore";

import { findButton, flushPromises } from "../../support/dom";
import { jsonResponse } from "../../support/http";
import { mountVueComponent } from "../../support/renderVue";
import { RECORDING_URL } from "../fixtures/recording";
import {
  setupRecordingsErrorMock,
  setupRecordingsFetchMock,
} from "../mocks/recordingsFetch";
import { setupScreenRecorderHookMock } from "../mocks/useScreenRecorder";

vi.mock(
  "@src/lib/screenRecording/useScreenRecorder",
  async () =>
    (await import("../mocks/useScreenRecorder")).useScreenRecorderModule,
);

const getHeaders = () =>
  [...document.querySelectorAll("th")].map((cell) => cell.textContent?.trim());

describe("UserScreenRecordings", () => {
  let app: Awaited<ReturnType<typeof mountVueComponent>> | undefined;

  const mountComponent = async () => {
    app = await mountVueComponent(UserScreenRecordings);
  };

  beforeEach(() => {
    setupScreenRecorderHookMock();
    clearAuthenticatedUser();
  });

  afterEach(() => {
    app?.unmount();
    app = undefined;
    clearAuthenticatedUser();
  });

  it("shows the loading state while recordings are loading", async () => {
    let resolveFetch: (response: Response) => void = () => {};
    vi.stubGlobal(
      "fetch",
      vi.fn(
        () =>
          new Promise<Response>((resolve) => {
            resolveFetch = resolve;
          }),
      ),
    );
    await mountComponent();

    expect(document.querySelector('[role="status"]')).not.toBeNull();
    resolveFetch(jsonResponse({ data: { recordings: [] } }));
    await flushPromises();
    await nextTick();

    expect(document.querySelector('[role="status"]')).toBeNull();
  });

  it("renders recordings and reloads after a new upload", async () => {
    const { fetchMock, recordings } = setupRecordingsFetchMock();
    await mountComponent();
    await flushPromises();
    await nextTick();

    expect(fetchMock).toHaveBeenCalledWith("/api/screen-recordings");
    expect(getHeaders()).not.toContain("Utente");
    expect(document.body.textContent).toContain("Demo");
    expect(document.body.textContent).toContain("00:45");
    expect(document.body.textContent).toContain("488 KB");
    expect(document.body.textContent).toContain("In corso");
    expect(
      document
        .querySelector('a[href="/screen-recordings/rec-1"]')
        ?.textContent?.trim(),
    ).toBe("Mostra");
    expect(findButton("Nuova registrazione").classList.contains("btn-md")).toBe(
      true,
    );

    recordings[0].title = "Aggiornata";
    emitAppEvent("videoRecorded", { shareUrl: RECORDING_URL });
    await flushPromises();
    await nextTick();

    expect(fetchMock).toHaveBeenCalledTimes(2);
    expect(document.body.textContent).toContain("Aggiornata");
  });

  it("shows the user column and tooltip only for admins", async () => {
    setAuthenticatedUser({ id: "admin-1", role: "admin" });
    setupRecordingsFetchMock();
    await mountComponent();
    await flushPromises();
    await nextTick();

    expect(getHeaders()).toContain("Utente");
    expect(document.querySelectorAll("tbody .avatar").length).toBe(2);
    const tooltip = document.querySelector(".tooltip");
    expect(tooltip?.getAttribute("data-tip")).toBe("Ada");
    expect(tooltip?.closest(".avatar")).toBeNull();
  });

  it("shows the empty state when there are no recordings", async () => {
    setupRecordingsFetchMock([]);
    await mountComponent();
    await flushPromises();
    await nextTick();

    expect(document.body.textContent).toContain(
      "Nessuna registrazione disponibile.",
    );
    expect(document.querySelector("table")).toBeNull();
    expect(findButton("Nuova registrazione").classList.contains("btn-sm")).toBe(
      true,
    );
  });

  it("shows the API error when loading fails", async () => {
    setupRecordingsErrorMock();
    await mountComponent();
    await flushPromises();
    await nextTick();

    expect(document.body.textContent).toContain("Errore API");
    expect(document.querySelector("table")).toBeNull();
  });

  it("falls back to a generic error on network failure", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(async () => {
        throw new Error("network down");
      }),
    );
    await mountComponent();
    await flushPromises();
    await nextTick();

    expect(document.body.textContent).toContain(
      "Impossibile caricare le registrazioni.",
    );
  });
});
