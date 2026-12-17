const alert = document.querySelector("#t-alert");
const alertTitle = document.querySelector("#t-alert-title");
const alertMessage = document.querySelector("#t-alert-message");
const alertCloseButton = document.querySelector("#t-alert-close");

const STYLES = new Set([
  "info",
  "success",
  "error",
  "warning",
  "primary",
  "secondary",
  "accent",
]);

let autoCloseTimer;

const close = () => {
  clearTimeout(autoCloseTimer);
  alert.hidden = true;
};

const openAlert = ({ title, message, style }) => {
  if (alert && message) {
    clearTimeout(autoCloseTimer);

    alertTitle.textContent = title ?? "";
    alertTitle.hidden = !title;
    alertMessage.textContent = message;

    if (style) {
      const normalized = style.toLowerCase();
      alert.dataset.style = STYLES.has(normalized) ? normalized : "info";
    }

    alert.hidden = false;

    autoCloseTimer = setTimeout(close, 10000);
  }
};

alertCloseButton.addEventListener("click", () => {
  close();
});

window.notify = (message, title = null, style = null) => {
  document.dispatchEvent(
    new CustomEvent("notify", {
      detail: {
        title: title,
        message: message,
        style: style?.toLowerCase(),
      },
    }),
  );
};

document.addEventListener("notify", (event) => {
  openAlert(event.detail ?? {});
});

export {};
