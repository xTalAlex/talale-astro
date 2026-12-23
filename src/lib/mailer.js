import { getSecret } from "astro:env/server";

const MAILTRAP_SEND_URL = "https://send.api.mailtrap.io/api/send";
const MAILTRAP_TIMEOUT_MS = 8000;

/**
 * Sends an email through the Mailtrap HTTP API.
 *
 * @param {{
 *   to: { email: string, name?: string },
 *   subject: string,
 *   html: string,
 * }} mail
 */
export async function sendMail({ to, subject, html }) {
  const token = getSecret("MAILTRAP_API_TOKEN");
  const senderEmail = getSecret("MAILTRAP_SENDER_EMAIL");
  const senderName = getSecret("MAILTRAP_SENDER_NAME");

  if (!token || !senderEmail) {
    throw new Error("Missing Mailtrap configuration");
  }

  const response = await fetch(MAILTRAP_SEND_URL, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      from: { email: senderEmail, name: senderName },
      to: [to],
      subject,
      html,
    }),
    signal: AbortSignal.timeout(MAILTRAP_TIMEOUT_MS),
  });

  if (!response.ok) {
    const body = (await response.text().catch(() => "")).slice(0, 500);
    const error = new Error(
      `Mailtrap send failed (${response.status}): ${body}`,
    );
    error.status = response.status;
    error.code = "MAILTRAP_SEND_FAILED";
    throw error;
  }
}

/**
 * Logs only safe details about an email sending error, without headers or
 * config objects that may contain secrets.
 *
 * @param {string} context
 * @param {unknown} error
 */
export function logMailError(context, error) {
  /** @type {Record<string, unknown>} */
  const details = {
    name: error instanceof Error ? error.name : undefined,
    message: error instanceof Error ? error.message : String(error),
  };

  if (error && typeof error === "object") {
    if ("status" in error) details.status = error.status;
    if ("code" in error) details.code = error.code;
  }

  console.error(context, details);
}
