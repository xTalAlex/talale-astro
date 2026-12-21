import { defineConfig } from "astro/config";
import Config from "./src/config/general.json";
import { sitemapFilter } from "./src/config/sitemap.js";
import vue from "@astrojs/vue";
import sitemap from "@astrojs/sitemap";
import icon from "astro-icon";
import netlify from "@astrojs/netlify";
import tailwindcss from "@tailwindcss/vite";
import react from "@astrojs/react";
import markdoc from "@astrojs/markdoc";
import keystatic from "@keystatic/astro";
import Icons from "unplugin-icons/vite";

export default defineConfig({
  site: Config.url,
  output: "static",

  adapter: netlify({
    imageCDN: false,
  }),

  integrations: [
    vue(),
    icon(),
    sitemap({
      filter: sitemapFilter,
    }),
    react(),
    markdoc(),
    keystatic(),
  ],

  vite: {
    plugins: [tailwindcss(), Icons({ compiler: "vue3" })],
  },
});
