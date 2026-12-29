// @vitest-environment node
import { expect, it } from "vitest";

import * as Utils from "@src/lib/utils";

it("date is formatted", () => {
  expect(Utils.formatDate("2024-03-05T18:27:37.043Z", "short")).toBe(
    "05/03/2024",
  );
  expect(Utils.formatDate("2024-03-05T18:27:37.043Z", "long")).toBe(
    "5 mar 2024",
  );
  expect(Utils.formatDate("2024-03-05T18:27:37.043Z", "longest")).toBe(
    "mar 5 mar 2024",
  );
});

it("adjacent cells calculated", () => {
  expect(Utils.adjacentCells(1, 1, 5, 5).length).toBe(8);
  expect(Utils.adjacentCells(0, 0, 5, 5).length).toBe(3);
  expect(Utils.adjacentCells(4, 4, 5, 5).length).toBe(3);
});

it("strings are trimmed", () => {
  expect(Utils.toTrimmedAlphanumeric("ciao3-é soCos")).toBe("ciao3 soCos");
});

it("strings are slugified", () => {
  expect(Utils.slugify("ciao3-é soCos")).toBe("ciao3-e-socos");
});

it("durations are formatted as mm:ss", () => {
  expect(Utils.formatDuration(0)).toBe("00:00");
  expect(Utils.formatDuration(59_999)).toBe("00:59");
  expect(Utils.formatDuration(60_000)).toBe("01:00");
  expect(Utils.formatDuration(600_000)).toBe("10:00");
});

it("file sizes are formatted", () => {
  expect(Utils.formatFileSize(0)).toBe("1 KB");
  expect(Utils.formatFileSize(512)).toBe("1 KB");
  expect(Utils.formatFileSize(1024)).toBe("1 KB");
  expect(Utils.formatFileSize(2048)).toBe("2 KB");
  expect(Utils.formatFileSize(1_048_576)).toBe("1.0 MB");
  expect(Utils.formatFileSize(1_572_864)).toBe("1.5 MB");
});

it("phone gets international prefix", () => {
  expect(Utils.addPhonePrefix("3485650564")).toBe("+393485650564");
  expect(Utils.addPhonePrefix("348 565 0564")).toBe("+393485650564");
  expect(Utils.addPhonePrefix("+393485650564")).toBe("+393485650564");
  expect(Utils.addPhonePrefix("00393485650564")).toBe("+393485650564");
  expect(Utils.addPhonePrefix("3485650564", "+1")).toBe("+13485650564");
  expect(Utils.addPhonePrefix("")).toBe("");
});
