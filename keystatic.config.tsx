import { config } from "@keystatic/core";
import { brand } from "./keystatic/brand";
import { navigation } from "./keystatic/navigation";
import { projects } from "./keystatic/collections/projects";
import { posts } from "./keystatic/collections/posts";
import { general } from "./keystatic/singletons/general";
import { freelance } from "./keystatic/singletons/freelance";
import { llmsContext } from "./keystatic/singletons/llmsContext";
import { ads } from "./keystatic/singletons/ads";

export default config({
  storage: import.meta.env.DEV
    ? { kind: "local" }
    : { kind: "github", repo: "xTalAlex/talale-astro" },

  ui: {
    brand,
    navigation,
  },

  collections: {
    projects,
    posts,
  },

  singletons: {
    general,
    freelance,
    llmsContext,
    ads,
  },
});
