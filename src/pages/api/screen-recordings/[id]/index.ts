import type { APIRoute } from "astro";

import { jsonResponse } from "@src/lib/api/response";
import { deleteScreenRecordingForRequest } from "@src/lib/screenRecording/api/delete";
import { updateScreenRecordingForRequest } from "@src/lib/screenRecording/api/update";

export const prerender = false;

export const PATCH: APIRoute = async ({ params, request }) => {
  return jsonResponse(
    await updateScreenRecordingForRequest(params.id ?? "", request),
  );
};

export const DELETE: APIRoute = async ({ params, request }) => {
  return jsonResponse(
    await deleteScreenRecordingForRequest(params.id ?? "", request),
  );
};
