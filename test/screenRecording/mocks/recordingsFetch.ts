import { vi } from "vitest";

import { jsonResponse } from "../../support/http";
import { createScreenRecordings } from "../fixtures/recording";

export function setupRecordingsFetchMock(
  recordings = createScreenRecordings(),
) {
  const fetchMock = vi.fn(async () => jsonResponse({ data: { recordings } }));
  vi.stubGlobal("fetch", fetchMock);
  return { fetchMock, recordings };
}

export function setupRecordingsErrorMock(error = "Errore API", status = 500) {
  const fetchMock = vi.fn(async () => jsonResponse({ error }, status));
  vi.stubGlobal("fetch", fetchMock);
  return fetchMock;
}
