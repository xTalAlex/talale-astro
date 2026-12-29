import { vi } from "vitest";

export const notificationNotifyMock = vi.fn();

export const notificationStoreModule = {
  notify: notificationNotifyMock,
};
