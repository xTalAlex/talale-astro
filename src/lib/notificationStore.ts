import { atom } from "nanostores";

export const NOTIFICATION_STYLES = [
  "info",
  "success",
  "error",
  "warning",
  "primary",
  "secondary",
  "accent",
] as const;

export type NotificationStyle = (typeof NOTIFICATION_STYLES)[number];

export interface AppNotification {
  message: string;
  title: string | null;
  style: NotificationStyle;
}

export const notification = atom<AppNotification | null>(null);

export function normalizeNotificationStyle(
  style: string | null | undefined,
): NotificationStyle {
  const normalized = style?.toLowerCase();
  return NOTIFICATION_STYLES.includes(normalized as NotificationStyle)
    ? (normalized as NotificationStyle)
    : "info";
}

export function notify(
  message: string,
  title: string | null = null,
  style: string | null = null,
) {
  notification.set({
    message,
    title,
    style: normalizeNotificationStyle(style),
  });
}

export function clearNotification() {
  notification.set(null);
}
