import type { APIRoute } from "astro";
import { auth } from "@src/lib/auth";
import { getRankings, upsertRanking } from "@src/lib/database";

export const prerender = false;

export const GET: APIRoute = async () => {
  let status = 500;
  let rankings = null;
  let error = "";

  await getRankings()
    .then((data) => {
      rankings = data;
      status = 200;
    })
    .catch((error) => {
      console.error("Failed to fetch rankings", error);
      error = "Failed to fetch rankings";
    });

  return new Response(JSON.stringify({ rankings, ...(error && { error }) }), {
    status: status,
    headers: {
      "Content-Type": "application/json",
    },
  });
};

const validatePostRequest = (
  body: unknown,
): { victory: boolean } | { failed: Record<string, string> } => {
  const victory = (body as { victory?: unknown } | null)?.victory;

  return typeof victory === "boolean"
    ? { victory }
    : { failed: { victory: "The victory field must be a boolean" } };
};

export const POST: APIRoute = async ({ request }) => {
  let status = 500;
  let result = null;
  let error = "Failed to update ranking";

  const session = await auth.api.getSession({ headers: request.headers });

  if (!session?.user) {
    status = 403;
    error = "Could not identify user";
  } else {
    const body = await request.json().catch(() => ({}));
    const validated = validatePostRequest(body);

    if ("failed" in validated) {
      status = 400;
      error = Object.values(validated.failed).join(", ");
    } else {
      const { victory } = validated;
      await upsertRanking(session.user.id, { victory })
        .then((upsertResult) => {
          status = upsertResult.created ? 201 : 200;
          result = {
            message: upsertResult.created ? "User created" : "User updated",
            id: upsertResult.userId,
            curStreak: upsertResult.curStreak,
            streakRecord: upsertResult.streakRecord,
          };
          error = "";
        })
        .catch((error) => {
          console.error("Failed to update ranking", error);
          error = "Failed to update ranking";
        });
    }
  }

  return new Response(JSON.stringify({ result, ...(error && { error }) }), {
    status: status,
    headers: {
      "Content-Type": "application/json",
    },
  });
};
