import Config from "@src/config/general.json";
import { onAppEvent } from "@src/lib/appEvents";
import { notify } from "@src/lib/notificationStore";

export function initMessageBox() {
  const form = document.getElementById("messagebox") as HTMLFormElement;
  const messageInput = document.getElementById(
    "message",
  ) as HTMLTextAreaElement;
  const emailInput = document.getElementById("email") as HTMLInputElement;
  const privacyCheckbox = document.getElementById(
    "privacy-check",
  ) as HTMLInputElement;
  const submitButton = document.getElementById(
    "submit-button",
  ) as HTMLButtonElement;
  const controller = new AbortController();
  const { signal } = controller;

  const isFormFilled = () => {
    return (
      messageInput.value.trim() != "" &&
      emailInput.value.trim() != "" &&
      privacyCheckbox.checked
    );
  };

  const trackGoogleEvent = () => {
    window.dataLayerPush?.({
      event: "generate_lead",
      form_name: "messagebox",
    });
  };

  const handleError = () => {
    notify(Config.messagebox.error, null, "error");
    messageInput.disabled = false;
    emailInput.disabled = false;
    submitButton.disabled = false;
    submitButton.removeAttribute("aria-busy");
  };

  const handleSuccess = () => {
    notify(Config.messagebox.success, null, "success");
    messageInput.value = "";
    emailInput.value = "";
    submitButton.removeAttribute("aria-busy");
    trackGoogleEvent();
  };

  const handleSubmit = (event: SubmitEvent) => {
    event.preventDefault();
    if (isFormFilled()) {
      const data = new FormData(form);
      data.set("message", messageInput.value.trim());
      messageInput.disabled = true;
      emailInput.disabled = true;
      submitButton.disabled = true;
      submitButton.setAttribute("aria-busy", "true");
      fetch("/", {
        method: "POST",
        headers: {
          "Content-Type": "application/x-www-form-urlencoded",
        },
        body: new URLSearchParams(data as any).toString(),
      })
        .then((res) => {
          if (res.status == 200) handleSuccess();
          else handleError();
        })
        .catch((error) => {
          console.error("Message send failed", error);
          handleError();
        });
    }
  };

  form.addEventListener(
    "input",
    () => {
      submitButton.disabled = !isFormFilled();
    },
    { signal },
  );
  form.addEventListener("submit", handleSubmit, { signal });

  onAppEvent(
    "videoRecorded",
    ({ shareUrl }) => {
      if (messageInput.value.length > 0) {
        messageInput.value += "\n";
      }
      messageInput.value += `Ho registrato un video messaggio: ${shareUrl}`;
      messageInput.dispatchEvent(new Event("input", { bubbles: true }));
    },
    { signal },
  );

  return {
    destroy() {
      controller.abort();
    },
  };
}
