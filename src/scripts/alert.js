const STYLES = new Set([
  "info",
  "success",
  "error",
  "warning",
  "primary",
  "secondary",
  "accent",
]);

export function initAlert() {
  const alert = document.querySelector("#t-alert");
  const alertTitle = document.querySelector("#t-alert-title");
  const alertMessage = document.querySelector("#t-alert-message");
  const alertCloseButton = document.querySelector("#t-alert-close");

  let autoCloseTimer;

  const close = () => {
    clearTimeout(autoCloseTimer);
    if (alert) alert.hidden = true;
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

  const handleClose = () => {
    close();
  };

  const previousNotify = window.notify;
  const notify = (message, title = null, style = null) => {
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
  window.notify = notify;

  const handleNotify = (event) => {
    openAlert(event.detail ?? {});
  };

  alertCloseButton?.addEventListener("click", handleClose);
  document.addEventListener("notify", handleNotify);

  return {
    destroy() {
      clearTimeout(autoCloseTimer);
      alertCloseButton?.removeEventListener("click", handleClose);
      document.removeEventListener("notify", handleNotify);
      if (window.notify === notify) {
        if (previousNotify === undefined) delete window.notify;
        else window.notify = previousNotify;
      }
    },
  };
}
