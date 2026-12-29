const makeProject = (
  id: string,
  title: string,
  pubDate: string,
  options: { portfolio?: boolean; featured?: boolean } = {},
) => ({
  id,
  data: {
    title,
    description: `Description for ${title}`,
    link: `https://example.com/${id}`,
    pubDate: new Date(pubDate),
    thumb: `/uploads/${id}.png`,
    portfolio: options.portfolio ?? true,
    featured: options.featured ?? false,
  },
});

export const projects = [
  makeProject("featured-project", "Featured project", "2020-01-01", {
    featured: true,
  }),
  makeProject("newest-project", "Newest project", "2026-05-10"),
  makeProject("second-project", "Second project", "2026-04-10"),
  makeProject("third-project", "Third project", "2026-03-10"),
  makeProject("fourth-project", "Fourth project", "2026-02-10"),
  makeProject("fifth-project", "Fifth project", "2026-01-10"),
  makeProject("sixth-project", "Sixth project", "2025-12-10"),
  makeProject("seventh-project", "Seventh project", "2025-11-10"),
  makeProject("eighth-project", "Eighth project", "2025-10-10"),
  makeProject("ninth-project", "Ninth project", "2025-09-10"),
  makeProject("tenth-project", "Tenth project", "2025-08-10"),
  makeProject("hidden-project", "Hidden project", "2026-06-10", {
    portfolio: false,
  }),
];
