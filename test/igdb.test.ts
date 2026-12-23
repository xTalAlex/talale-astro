// @vitest-environment node
import { beforeEach, describe, expect, it, vi } from "vitest";

import { cleanupAfterEach } from "./helpers";

vi.mock("astro:env/server", () => ({
  getSecret: (key: string) => process.env[key],
}));

cleanupAfterEach();

const jsonResponse = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { "content-type": "application/json" },
  });

describe("igdb", () => {
  beforeEach(() => {
    // igdb reads getSecret when the module is loaded, so env stubs must
    // be applied and the module re-imported dynamically before calling it.
    vi.stubEnv("IGDB_CLIENT", "client-id");
    vi.stubEnv("IGDB_SECRET", "client-secret");
    vi.stubEnv("IGDB_ENDPOINT", "https://igdb.test/v4");
    vi.resetModules();
  });

  it("fetches a console from IGDB", async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce(
        jsonResponse({ access_token: "token", expires_in: 3600 }),
      )
      .mockResolvedValueOnce(
        jsonResponse([{ id: 508, name: "Nintendo Switch 2" }]),
      );
    vi.stubGlobal("fetch", fetchMock);

    const { getConsole } = await import("@src/lib/igdb");
    const platform = await getConsole("Nintendo Switch 2");

    expect(platform).toMatchObject({ id: 508, name: "Nintendo Switch 2" });
    expect(fetchMock).toHaveBeenCalledTimes(2);
    const [authUrl, authOptions] = fetchMock.mock.calls[0];
    expect(String(authUrl)).toContain("https://id.twitch.tv/oauth2/token");
    expect(authOptions.method).toBe("POST");
    const [platformsUrl, platformsOptions] = fetchMock.mock.calls[1];
    expect(String(platformsUrl)).toBe("https://igdb.test/v4/platforms");
    expect(platformsOptions).toMatchObject({
      method: "POST",
      headers: {
        Accept: "application/json",
        "Client-ID": "client-id",
        Authorization: "Bearer token",
      },
      body: 'fields *; where name = "Nintendo Switch 2"; limit 1;',
    });
  });
});
