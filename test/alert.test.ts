// @vitest-environment happy-dom
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { nextTick } from "vue";

import NotificationAlert from "@src/components/vue/NotificationAlert.vue";
import { clearNotification, notify } from "@src/lib/notificationStore";

import { cleanupAfterEach, mountVueComponent } from "./helpers";

cleanupAfterEach();

const getAlert = () => document.getElementById("t-alert") as HTMLElement | null;
const getTitle = () =>
  document.getElementById("t-alert-title") as HTMLElement | null;
const getMessage = () =>
  document.getElementById("t-alert-message") as HTMLElement | null;

describe("alert", () => {
  let app: Awaited<ReturnType<typeof mountVueComponent>>;
  let notifyAndRender: (
    message: string,
    title?: string | null,
    style?: string | null,
  ) => Promise<void>;

  beforeEach(async () => {
    vi.useFakeTimers();
    clearNotification();
    app = await mountVueComponent(NotificationAlert);
    notifyAndRender = async (message, title = null, style = null) => {
      notify(message, title, style);
      await nextTick();
    };
  });

  afterEach(() => {
    app.unmount();
    clearNotification();
  });

  it("shows title, message and normalized style through notify", async () => {
    await notifyAndRender("Operation success", "Done", "SUCCESS");

    expect(getAlert()?.hidden).toBe(false);
    expect(getTitle()?.textContent).toBe("Done");
    expect(getMessage()?.textContent).toBe("Operation success");
    expect(getAlert()?.classList.contains("alert-success")).toBe(true);
    expect(getAlert()?.classList.contains("text-success-content")).toBe(true);
  });

  it("hides the title and falls back to info for unknown styles", async () => {
    await notifyAndRender("Message only", null, "unknown");

    expect(getAlert()?.hidden).toBe(false);
    expect(getTitle()).toBeNull();
    expect(getMessage()?.textContent).toBe("Message only");
    expect(getAlert()?.classList.contains("alert-info")).toBe(true);
  });

  it("closes automatically after 10 seconds", async () => {
    await notifyAndRender("Temporary", null, "warning");

    vi.advanceTimersByTime(9999);
    await nextTick();
    expect(getAlert()).not.toBeNull();

    vi.advanceTimersByTime(1);
    await nextTick();
    expect(getAlert()).toBeNull();
  });

  it("closes from the button and cancels the auto-close timer", async () => {
    await notifyAndRender("To close", null, "error");
    (document.getElementById("t-alert-close") as HTMLButtonElement).click();
    await nextTick();

    expect(getAlert()).toBeNull();

    vi.advanceTimersByTime(10000);
    await nextTick();
    expect(getAlert()).toBeNull();
  });

  it("ignores notifications without a message", async () => {
    await notifyAndRender("", "Title", "info");

    expect(getAlert()).toBeNull();
  });
});
