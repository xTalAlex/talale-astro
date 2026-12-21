import type { APIRoute } from "astro";

import { auth } from "@src/lib/auth";

export const prerender = false;

export const ALL: APIRoute = async (ctx) => {
  return auth.handler(ctx.request);
};
