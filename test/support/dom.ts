export const flushPromises = () =>
  new Promise((resolve) => setTimeout(resolve, 0));

export function click(element: Element) {
  element.dispatchEvent(
    new MouseEvent("click", { bubbles: true, cancelable: true }),
  );
}

export function rightClick(element: Element) {
  const event = new MouseEvent("contextmenu", {
    bubbles: true,
    cancelable: true,
  });
  element.dispatchEvent(event);
  return event;
}

export function submitForm(form: HTMLFormElement | null) {
  form?.dispatchEvent(new Event("submit", { bubbles: true, cancelable: true }));
}

export function setInputValue(
  element: HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement,
  value: string,
  eventName = "input",
) {
  element.value = value;
  element.dispatchEvent(new Event(eventName, { bubbles: true }));
}

export function findButton(label: string) {
  const buttons = [...document.querySelectorAll("button")];
  let button = buttons.find(
    (candidate) => candidate.textContent?.trim() === label,
  );

  if (!button) {
    button = buttons.find(
      (candidate) =>
        candidate.getAttribute("aria-label") === label ||
        candidate.textContent?.includes(label),
    );
  }

  if (!button) {
    throw new Error(`Button not found: ${label}`);
  }

  return button;
}
