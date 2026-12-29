import { describe, expect, it } from "vitest";

import { jsonResponse } from "@src/lib/api/response";

describe("api response", () => {
  it("serializes successful results without an error field", async () => {
    const response = jsonResponse({
      status: 201,
      data: { id: "rec-1" },
      error: "",
    });

    expect(response.status).toBe(201);
    expect(response.headers.get("content-type")).toContain("application/json");
    await expect(response.json()).resolves.toEqual({ data: { id: "rec-1" } });
  });

  it("serializes error results with the error message", async () => {
    const response = jsonResponse({
      status: 400,
      data: null,
      error: "Invalid request body",
    });

    expect(response.status).toBe(400);
    await expect(response.json()).resolves.toEqual({
      data: null,
      error: "Invalid request body",
    });
  });
});
