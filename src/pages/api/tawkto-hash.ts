import type { APIRoute } from "astro";
import { getSecret } from "astro:env/server";
import CryptoJS from "crypto-js";

export const prerender = false;

export const POST: APIRoute = async ({ request }) => {
  let status = 200;
  let payload: { hash?: string; error?: string } = {};

  try {
    const body = await request.json();
    const { email } = body ?? {};

    if (typeof email !== "string" || !email) {
      status = 400;
      payload = { error: "Missing email" };
    } else {
      const key = getSecret("TAWKTO_SECRET_KEY");

      if (!key) {
        console.error("TAWKTO_SECRET_KEY is not configured");
        status = 500;
        payload = { error: "Internal server error" };
      } else {
        payload = {
          hash: CryptoJS.enc.Base64.stringify(CryptoJS.HmacSHA256(email, key)),
        };
      }
    }
  } catch (error) {
    console.error("tawkto-hash error:", error);
    status = 500;
    payload = { error: "Internal server error" };
  }

  return new Response(JSON.stringify(payload), {
    status,
    headers: {
      "Content-Type": "application/json",
    },
  });
};
