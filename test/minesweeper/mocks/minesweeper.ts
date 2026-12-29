import { vi } from "vitest";

export const confettiMock = vi.fn();
export const confettiModule = { default: confettiMock };
export const createBoardMock = vi.fn();
