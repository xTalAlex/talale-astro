import { collection, fields } from "@keystatic/core";

import { requiredUploadImage, titleSlugField, uploadImage } from "../shared";

export const projects = collection({
  label: "Progetti",
  slugField: "title",
  path: "src/content/projects/*",
  format: { contentField: "content" },
  columns: ["pubDate"],
  // entryLayout: "content",
  schema: {
    title: titleSlugField(),
    link: fields.url({
      label: "Link",
      validation: { isRequired: true },
    }),
    thumb: requiredUploadImage({
      label: "Thumb",
    }),
    description: fields.text({
      label: "Descrizione",
      multiline: true,
      validation: { isRequired: true },
    }),
    pubDate: fields.datetime({
      label: "Data pubblicazione",
      validation: { isRequired: true },
    }),
    portfolio: fields.checkbox({
      label: "Portfolio",
      defaultValue: false,
    }),
    featured: fields.checkbox({
      label: "Featured",
      defaultValue: false,
    }),
    gallery: fields.array(
      uploadImage({
        label: "Immagine",
      }),
      {
        label: "Galleria",
      },
    ),
    content: fields.markdoc({
      label: "Content",
      extension: "md",
    }),
  },
});
