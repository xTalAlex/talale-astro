import type { APIRoute } from "astro";

import { jsonResponse } from "@src/lib/api/response";
import { createScreenRecordingForRequest } from "@src/lib/screenRecording/api/create";
import { listScreenRecordingsForRequest } from "@src/lib/screenRecording/api/list";

export const prerender = false;

export const GET: APIRoute = async ({ request }) => {
  return jsonResponse(await listScreenRecordingsForRequest(request));
};

export const POST: APIRoute = async ({ request, clientAddress }) => {
  return jsonResponse(
    await createScreenRecordingForRequest(request, clientAddress),
  );
};
