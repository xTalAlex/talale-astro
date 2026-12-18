export function cycleMarker(
  target: HTMLElement,
  flagTemplate: HTMLTemplateElement,
  unownTemplate: HTMLTemplateElement,
) {
  const cell = target.tagName === "IMG" ? target.parentElement : target;
  if (cell) {
    const marker =
      target.tagName === "IMG" ? target : cell.querySelector("img");
    const kind = marker?.getAttribute("data-kind");

    if (!kind) {
      cell.replaceChildren(flagTemplate.content.cloneNode(true));
    } else if (kind === "flag") {
      cell.replaceChildren(unownTemplate.content.cloneNode(true));
    } else if (kind === "unown") {
      cell.replaceChildren();
    }
  }
}
