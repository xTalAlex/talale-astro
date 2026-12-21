import { fields, singleton } from "@keystatic/core";

export const llmsContext = singleton({
  label: "Contesto per LLM",
  path: "src/data/markdown/llms-context",
  format: { contentField: "content" },
  entryLayout: "content",
  schema: {
    content: fields.markdoc({
      label: "Contenuto",
      extension: "md",
      description:
        "Copy editoriale incluso in llms.txt: posizionamento, cliente ideale, contesto per LLM e motori AI.",
    }),
  },
});
