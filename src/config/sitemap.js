const excludedPatterns = [
  /^https:\/\/talale\.it\/admin/,
  /^https:\/\/talale\.it\/keystatic/,
  /^https:\/\/talale\.it\/privacy-policy/,
  /^https:\/\/talale\.it\/cookie-policy/,
  /^https:\/\/talale\.it\/profile/,
  /^https:\/\/talale\.it\/reset-password/,
  /^https:\/\/talale\.it\/screen-recordings/,
  /https:\/\/talale\.it\/nintendo-switch\/([2-9](\d*)|1(\d+))\//,
];

export function sitemapFilter(page) {
  return !excludedPatterns.some((pattern) => pattern.test(page));
}
