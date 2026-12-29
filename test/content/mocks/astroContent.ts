import { vi } from "vitest";

export const getCollectionMock = vi.fn();

export const astroContentModule = {
  getCollection: getCollectionMock,
};
