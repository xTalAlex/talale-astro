import { atom } from "nanostores";

export interface ConfirmationOptions {
  title: string;
  description?: string | null;
  confirmLabel?: string | null;
  theme?: string | null;
  onConfirm: () => void;
  onCancel?: () => void;
}

export interface ConfirmationRequest {
  title: string;
  description: string;
  confirmLabel: string;
  theme: string;
  onConfirm: () => void;
  onCancel: () => void;
}

export const confirmationRequest = atom<ConfirmationRequest | null>(null);

/** Opens the shared confirmation modal with the given copy and callbacks. */
export function openConfirmation(options: ConfirmationOptions) {
  confirmationRequest.set({
    title: options.title.trim() || "Conferma",
    description: options.description?.trim() ?? "",
    confirmLabel: options.confirmLabel?.trim() || "Conferma",
    theme: options.theme ?? "primary",
    onConfirm: options.onConfirm,
    onCancel: options.onCancel ?? (() => {}),
  });
}

/** Closes the modal and invokes the callback matching the user's choice. */
export function resolveConfirmation(confirmed: boolean) {
  const current = confirmationRequest.get();
  if (current) {
    confirmationRequest.set(null);
    if (confirmed) {
      current.onConfirm();
    } else {
      current.onCancel();
    }
  }
}
