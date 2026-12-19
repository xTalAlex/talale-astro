// @vitest-environment node
import { expect, it } from "vitest";

import { getConsole } from "@src/lib/igdb";

it("can fetch console from IGDB", async () => {
  const platform = await getConsole("Nintendo Switch 2");
  expect(typeof platform.id).toBe("number"); // 508
});

// it("can fetch game statuses from IGDB", async () => {
//   const statuses = await getGameStatuses();
//   console.log(statuses);
// });

// it("can fetch game types from IGDB", async () => {
//   const types = await getGameTypes();
//   const sortedTypes = types.sort((a, b) => a.id - b.id);
//   console.log(sortedTypes);
// });
