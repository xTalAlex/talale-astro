// @vitest-environment happy-dom
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { nextTick } from "vue";

import ConfirmationModal from "@src/components/vue/ConfirmationModal.vue";
import {
  confirmationRequest,
  openConfirmation,
} from "@src/lib/confirmationModalStore";

import { click, findButton } from "../../support/dom";
import { mountVueComponent } from "../../support/renderVue";

const getDialog = () => document.querySelector("dialog");

describe("ConfirmationModal", () => {
  let app: Awaited<ReturnType<typeof mountVueComponent>>;

  beforeEach(async () => {
    confirmationRequest.set(null);
    app = await mountVueComponent(ConfirmationModal);
  });

  afterEach(() => {
    app.unmount();
    confirmationRequest.set(null);
  });

  it("stays closed until a confirmation is requested", () => {
    expect(getDialog()?.open).toBe(false);
  });

  it("renders title, description, label and theme", async () => {
    const onConfirm = vi.fn();
    openConfirmation({
      title: "Delete?",
      description: "This action is permanent.",
      confirmLabel: "Delete",
      theme: "error",
      onConfirm,
    });
    await nextTick();

    expect(getDialog()?.open).toBe(true);
    expect(getDialog()?.textContent).toContain("Delete?");
    expect(getDialog()?.textContent).toContain("This action is permanent.");
    const confirm = findButton("Delete");
    expect(confirm.classList.contains("btn-error")).toBe(true);
    expect(document.activeElement).toBe(confirm);

    click(confirm);
    await nextTick();

    expect(onConfirm).toHaveBeenCalledTimes(1);
    expect(getDialog()?.open).toBe(false);
  });

  it("omits the description when empty", async () => {
    openConfirmation({ title: "Title only", onConfirm: vi.fn() });
    await nextTick();

    expect(
      getDialog()?.querySelector("#confirmation-modal-description"),
    ).toBeNull();
  });

  it("cancels from the cancel button, backdrop and Escape", async () => {
    const onCancel = vi.fn();
    openConfirmation({ title: "Cancel title", onConfirm: vi.fn(), onCancel });
    await nextTick();
    click(findButton("Annulla"));
    await nextTick();

    openConfirmation({ title: "Backdrop", onConfirm: vi.fn(), onCancel });
    await nextTick();
    click(findButton("Chiudi"));
    await nextTick();

    openConfirmation({ title: "Escape", onConfirm: vi.fn(), onCancel });
    await nextTick();
    getDialog()?.dispatchEvent(new Event("close"));
    await nextTick();

    expect(onCancel).toHaveBeenCalledTimes(3);
    expect(getDialog()?.open).toBe(false);
  });
});
