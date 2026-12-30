// @vitest-environment node
import { describe, expect, it } from "vitest";

import { sitemapFilter } from "@src/config/sitemap";

describe("sitemap filter", () => {
  it.each([
    "https://talale.it/",
    "https://talale.it/blog/",
    "https://talale.it/blog/example-post/",
    "https://talale.it/cv/",
    "https://talale.it/services/",
    "https://talale.it/restyling/",
    "https://talale.it/nintendo-switch/1/",
  ])("includes %s", (page) => {
    expect(sitemapFilter(page)).toBe(true);
  });

  it.each([
    "https://talale.it/admin",
    "https://talale.it/admin/",
    "https://talale.it/keystatic",
    "https://talale.it/keystatic/collections/posts/",
    "https://talale.it/privacy-policy/",
    "https://talale.it/cookie-policy/",
    "https://talale.it/profile/",
    "https://talale.it/reset-password/",
    "https://talale.it/screen-recordings/abc-123/",
    "https://talale.it/nintendo-switch/2/",
    "https://talale.it/nintendo-switch/9/",
    "https://talale.it/nintendo-switch/10/",
    "https://talale.it/nintendo-switch/12/",
  ])("excludes %s", (page) => {
    expect(sitemapFilter(page)).toBe(false);
  });
});
