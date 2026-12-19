import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import Alert from "@src/components/Alert.astro";
import { initAlert } from "@src/scripts/alert.js";

import {
  createTestContainer,
  mountComponent,
} from "./helpers/renderAstroComponent";

const container = await createTestContainer();

const notify = (
  message: string,
  title?: string | null,
  style?: string | null,
) => window.notify!(message, title, style);

const getAlert = () => document.getElementById("t-alert") as HTMLElement;
const getTitle = () => document.getElementById("t-alert-title") as HTMLElement;
const getMessage = () =>
  document.getElementById("t-alert-message") as HTMLElement;

describe("alert", () => {
  let alertInstance: { destroy(): void };

  beforeEach(async () => {
    vi.useFakeTimers();
    await mountComponent(container, Alert);
    alertInstance = initAlert();
  });

  afterEach(() => {
    alertInstance.destroy();
    vi.useRealTimers();
    vi.restoreAllMocks();
  });

  it("shows title, message and normalized style through window.notify", () => {
    notify("Operation success", "Done", "SUCCESS");

    expect(getAlert().hidden).toBe(false);
    expect(getTitle().textContent).toBe("Done");
    expect(getTitle().hidden).toBe(false);
    expect(getMessage().textContent).toBe("Operation success");
    expect(getAlert().dataset.style).toBe("success");
  });

  it("hides the title and falls back to info for unknown styles", () => {
    notify("Message only", null, "unknown");

    expect(getAlert().hidden).toBe(false);
    expect(getTitle().hidden).toBe(true);
    expect(getTitle().textContent).toBe("");
    expect(getMessage().textContent).toBe("Message only");
    expect(getAlert().dataset.style).toBe("info");
  });

  it("closes automatically after 10 seconds", () => {
    notify("Temporary", null, "warning");

    vi.advanceTimersByTime(9999);
    expect(getAlert().hidden).toBe(false);

    vi.advanceTimersByTime(1);
    expect(getAlert().hidden).toBe(true);
  });

  it("closes from the button and cancels the auto-close timer", () => {
    notify("To close", null, "error");
    (document.getElementById("t-alert-close") as HTMLButtonElement).click();

    expect(getAlert().hidden).toBe(true);

    vi.advanceTimersByTime(10000);
    expect(getAlert().hidden).toBe(true);
  });

  it("ignores notifications without a message", () => {
    notify("", "Title", "info");

    expect(getAlert().hidden).toBe(true);
  });
});
