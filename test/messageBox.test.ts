import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import MessageBox from "@src/components/MessageBox.astro";
import Config from "@src/config/general.json";
import { emitAppEvent } from "@src/lib/appEvents";
import { clearNotification, notification } from "@src/lib/notificationStore";
import { initMessageBox } from "@src/scripts/messageBox";

import { cleanupAfterEach, renderAstroComponentToBody } from "./helpers";

cleanupAfterEach();

const getForm = () => document.getElementById("messagebox") as HTMLFormElement;
const getMessage = () =>
  document.getElementById("message") as HTMLTextAreaElement;
const getEmail = () => document.getElementById("email") as HTMLInputElement;
const getPrivacy = () =>
  document.getElementById("privacy-check") as HTMLInputElement;
const getSubmit = () =>
  document.getElementById("submit-button") as HTMLButtonElement;

const fillForm = (
  message = "  Thank you for your help!  ",
  email = "ada@example.com",
  privacy = true,
) => {
  getMessage().value = message;
  getEmail().value = email;
  getPrivacy().checked = privacy;
  getForm().dispatchEvent(new Event("input", { bubbles: true }));
};

const submitForm = () => {
  getForm().dispatchEvent(
    new Event("submit", { bubbles: true, cancelable: true }),
  );
};

describe("message box", () => {
  let messageBoxInstance: { destroy(): void };
  let dataLayerPush: ReturnType<typeof vi.fn>;
  let fetchMock: ReturnType<typeof vi.fn>;

  beforeEach(async () => {
    await renderAstroComponentToBody(MessageBox);

    clearNotification();
    dataLayerPush = vi.fn();
    fetchMock = vi.fn();
    vi.stubGlobal("dataLayerPush", dataLayerPush);
    vi.stubGlobal("fetch", fetchMock);

    messageBoxInstance = initMessageBox();
  });

  afterEach(() => {
    messageBoxInstance.destroy();
    clearNotification();
  });

  it("enables submit only when message, email and privacy are valid", () => {
    expect(getSubmit().disabled).toBe(true);

    fillForm("   ", "ada@example.com", true);
    expect(getSubmit().disabled).toBe(true);

    fillForm("Hello", "ada@example.com", true);
    expect(getSubmit().disabled).toBe(false);

    fillForm("Hello", "ada@example.com", false);
    expect(getSubmit().disabled).toBe(true);
  });

  it("posts urlencoded data with the trimmed message and handles success", async () => {
    fetchMock.mockResolvedValue({ status: 200 });
    fillForm();
    submitForm();

    expect(fetchMock).toHaveBeenCalledTimes(1);
    const [url, options] = fetchMock.mock.calls[0];
    expect(url).toBe("/");
    expect(options.method).toBe("POST");
    expect(options.headers).toEqual({
      "Content-Type": "application/x-www-form-urlencoded",
    });
    const body = new URLSearchParams(options.body);
    expect(body.get("form-name")).toBe("messagebox");
    expect(body.get("message")).toBe("Thank you for your help!");
    expect(body.get("email")).toBe("ada@example.com");

    expect(getMessage().disabled).toBe(true);
    expect(getEmail().disabled).toBe(true);
    expect(getSubmit().disabled).toBe(true);
    expect(getSubmit().getAttribute("aria-busy")).toBe("true");

    await vi.waitFor(() =>
      expect(notification.get()).toEqual({
        message: Config.messagebox.success,
        title: null,
        style: "success",
      }),
    );
    expect(getMessage().value).toBe("");
    expect(getEmail().value).toBe("");
    expect(getSubmit().getAttribute("aria-busy")).toBeNull();
    expect(dataLayerPush).toHaveBeenCalledWith({
      event: "generate_lead",
      form_name: "messagebox",
    });
  });

  it("notifies an error and re-enables the form for a non-200 response", async () => {
    fetchMock.mockResolvedValue({ status: 500 });
    fillForm();
    submitForm();

    await vi.waitFor(() =>
      expect(notification.get()).toEqual({
        message: Config.messagebox.error,
        title: null,
        style: "error",
      }),
    );
    expect(getMessage().disabled).toBe(false);
    expect(getEmail().disabled).toBe(false);
    expect(getSubmit().disabled).toBe(false);
    expect(getSubmit().getAttribute("aria-busy")).toBeNull();
    expect(dataLayerPush).not.toHaveBeenCalled();
  });

  it("notifies an error and re-enables the form when the request rejects", async () => {
    fetchMock.mockRejectedValue(new Error("network down"));
    vi.spyOn(console, "error").mockImplementation(() => {});
    fillForm();
    submitForm();

    await vi.waitFor(() =>
      expect(notification.get()).toEqual({
        message: Config.messagebox.error,
        title: null,
        style: "error",
      }),
    );
    expect(console.error).toHaveBeenCalled();
    expect(getMessage().disabled).toBe(false);
    expect(getEmail().disabled).toBe(false);
    expect(getSubmit().disabled).toBe(false);
  });

  it("appends the recorded video link and enables submit", () => {
    getMessage().value = "";
    getEmail().value = "ada@example.com";
    getPrivacy().checked = true;
    expect(getSubmit().disabled).toBe(true);

    emitAppEvent("videoRecorded", { shareUrl: "https://share.zight.com/abc" });
    expect(getMessage().value).toBe(
      "Ho registrato un video messaggio: https://share.zight.com/abc",
    );
    expect(getSubmit().disabled).toBe(false);

    emitAppEvent("videoRecorded", { shareUrl: "https://share.zight.com/def" });
    expect(getMessage().value).toBe(
      "Ho registrato un video messaggio: https://share.zight.com/abc\n" +
        "Ho registrato un video messaggio: https://share.zight.com/def",
    );
  });
});
