import Config from "@src/config/general.json";
import { localPosts } from "@src/data/localPosts";

const API_URL = Config.blog.url + "/graphql";

async function fetchAPI(query, { variables } = {}) {
  const headers = { "Content-Type": "application/json" };
  const res = await fetch(API_URL, {
    method: "POST",
    headers,
    body: JSON.stringify({ query, variables }),
  });

  if (!res.ok) {
    throw new Error(`WP GraphQL HTTP ${res.status} ${res.statusText}`);
  }

  const json = await res.json();

  if (json.errors) {
    throw new Error("WP GraphQL Error: " + json.errors[0].message);
  }

  return json.data;
}

async function getPosts() {
  const data = await fetchAPI(`
    {
        posts(first: 50, where: {categoryName: "${Config.blog.category}"}) {
          nodes {
            id
            title
            slug
            link
            date
            excerpt
            content
            featuredImage {
              node {
                sourceUrl
                title
                altText
              }
            }
          }
        }
    }
    `);
  return data?.posts;
}

let wpPosts = [];

try {
  const { nodes = [] } = (await getPosts()) ?? {};
  wpPosts = nodes.map((post) => ({
    id: post.id,
    title: post.title,
    slug: post.slug,
    link: post.link,
    date: post.date,
    excerpt: post.excerpt ?? "",
    content: post.content ?? "",
    featuredImage: post.featuredImage?.node ?? {
      sourceUrl: `${Config.url}/images/sharepreview.png`,
      title: post.title,
      altText: post.title,
    },
  }));
} catch (error) {
  console.warn("WordPress posts unavailable, using local posts only.", error);
}

const posts = [...localPosts, ...wpPosts].sort(
  (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime(),
);

export { posts };
