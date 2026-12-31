// @vitest-environment node
import { afterEach, describe, expect, it, vi } from "vitest";

import {
  confirmationRequest,
  openConfirmation,
  resolveConfirmation,
} from "@src/lib/confirmationModalStore";

describe("confirmation modal store", () => {
  afterEach(() => {
    confirmationRequest.set(null);
  });

  it("opens with defaults", () => {
    openConfirmation({ title: "  Delete?  ", onConfirm: vi.fn() });

    expect(confirmationRequest.get()).toMatchObject({
      title: "Delete?",
      description: "",
      confirmLabel: "Conferma",
      theme: "primary",
    });
  });

  it("keeps custom description, label and theme", () => {
    openConfirmation({
      title: "Delete recording?",
      description: "This action is permanent.",
      confirmLabel: "Delete",
      theme: "error",
      onConfirm: vi.fn(),
    });

    expect(confirmationRequest.get()).toMatchObject({
      title: "Delete recording?",
      description: "This action is permanent.",
      confirmLabel: "Delete",
      theme: "error",
    });
  });

  it("calls onConfirm and closes when confirmed", () => {
    const onConfirm = vi.fn();
    const onCancel = vi.fn();
    openConfirmation({ title: "Confirm", onConfirm, onCancel });

    resolveConfirmation(true);

    expect(onConfirm).toHaveBeenCalledTimes(1);
    expect(onCancel).not.toHaveBeenCalled();
    expect(confirmationRequest.get()).toBeNull();
  });

  it("calls onCancel and closes when cancelled", () => {
    const onConfirm = vi.fn();
    const onCancel = vi.fn();
    openConfirmation({ title: "Confirm", onConfirm, onCancel });

    resolveConfirmation(false);

    expect(onCancel).toHaveBeenCalledTimes(1);
    expect(onConfirm).not.toHaveBeenCalled();
    expect(confirmationRequest.get()).toBeNull();
  });
});
