import type { APIRoute } from "astro";

import { jsonResponse } from "@src/lib/api/response";
import { completeScreenRecordingForRequest } from "@src/lib/screenRecording/api/complete";

export const prerender = false;

export const POST: APIRoute = async ({ params }) => {
  return jsonResponse(await completeScreenRecordingForRequest(params.id ?? ""));
};
