import { collection, fields } from "@keystatic/core";

import { requiredUploadImage, titleSlugField } from "../shared";

export const posts = collection({
  label: "Articoli blog",
  slugField: "title",
  path: "src/content/posts/*",
  format: { contentField: "content" },
  columns: ["pubDate", "draft"],
  schema: {
    title: titleSlugField(),
    pubDate: fields.datetime({
      label: "Data pubblicazione",
      validation: { isRequired: true },
    }),
    excerpt: fields.text({
      label: "Estratto",
      multiline: true,
      description:
        "Testo breve mostrato nell'indice del blog e usato come meta description.",
    }),
    cover: requiredUploadImage({
      label: "Copertina",
      directory: "public/uploads/blog",
      publicPath: "/uploads/blog/",
      description:
        "Immagine di copertina dell'articolo. Consigliato 1200x630 (PNG o JPG).",
    }),
    coverAlt: fields.text({
      label: "Testo alternativo copertina",
      description:
        "Descrizione dell'immagine per accessibilità e SEO. Se vuoto viene usato il titolo.",
    }),
    draft: fields.checkbox({
      label: "Bozza",
      defaultValue: false,
      description: "Se attivo, l'articolo non viene pubblicato sul sito.",
    }),
    content: fields.markdoc({
      label: "Contenuto",
      extension: "md",
    }),
  },
});
