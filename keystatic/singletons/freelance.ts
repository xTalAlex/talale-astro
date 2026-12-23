import { fields, singleton } from "@keystatic/core";

import { pixelartIconDescription, uploadImage } from "../shared";

export const freelance = singleton({
  label: "Freelance",
  path: "src/config/freelance",
  format: { data: "json" },
  schema: {
    piva: fields.text({
      label: "PIva",
    }),
    prices: fields.array(
      fields.object({
        name: fields.text({
          label: "Nome",
        }),
        description: fields.text({
          label: "Descrizione",
        }),
        info: fields.text({
          label: "Info",
        }),
        amount: fields.number({
          label: "Cifra",
          defaultValue: 0,
        }),
        amountInfo: fields.text({
          label: "Informazioni Cifra",
        }),
        plus: fields.checkbox({
          label: "Prezzo base",
          defaultValue: false,
        }),
        features: fields.array(
          fields.text({
            label: "Feature",
          }),
          {
            label: "Features",
            itemLabel: (props) => props.value || "Feature",
          },
        ),
        includesBaseServices: fields.checkbox({
          label: "Include servizi base",
          defaultValue: false,
        }),
        supportMonthsIncluded: fields.integer({
          label: "Mesi di manutenzioni inclusi",
          defaultValue: 0,
        }),
      }),
      {
        label: "Prezzi",
        itemLabel: (props) => props.fields.name.value || "Prezzo",
        validation: { length: { min: 3, max: 3 } },
      },
    ),
    supportServices: fields.array(
      fields.object({
        name: fields.text({
          label: "Nome",
        }),
        icon: fields.text({
          label: "Icona",
          description: pixelartIconDescription,
        }),
      }),
      {
        label: "Servizi di assistenza",
        itemLabel: (props) => props.fields.name.value || "Servizio",
        validation: { length: { min: 6, max: 6 } },
      },
    ),
    frameworks: fields.array(
      fields.object({
        name: fields.text({
          label: "Nome",
        }),
        logo: uploadImage({
          label: "Logo",
        }),
        url: fields.url({
          label: "URL",
        }),
      }),
      {
        label: "Frameworks",
        itemLabel: (props) => props.fields.name.value || "Framework",
      },
    ),
    features: fields.array(
      fields.object({
        title: fields.text({
          label: "Titolo",
        }),
        shortLabel: fields.text({
          label: "Etichetta breve",
          description:
            "Versione sintetica del titolo usata nei tag della sezione Restyling.",
        }),
        highlightInRestyling: fields.checkbox({
          label: "Mostra nella sezione Restyling",
          defaultValue: false,
        }),
        description: fields.text({
          label: "Descrizione",
          multiline: true,
        }),
      }),
      {
        label: "Features",
        itemLabel: (props) => props.fields.title.value || "Feature",
      },
    ),
    faq: fields.array(
      fields.object({
        question: fields.text({
          label: "Domanda",
        }),
        answer: fields.text({
          label: "Risposta",
          multiline: true,
        }),
      }),
      {
        label: "FAQ",
        itemLabel: (props) => props.fields.question.value || "Domanda",
      },
    ),
    redFlags: fields.array(
      fields.object({
        icon: fields.text({
          label: "Icona",
          description: pixelartIconDescription,
        }),
        title: fields.text({
          label: "Titolo",
        }),
        description: fields.text({
          label: "Descrizione",
          multiline: true,
        }),
      }),
      {
        label: "Red Flags",
        description:
          "Segnali che indicano la necessità di un restyling del sito",
        itemLabel: (props) => props.fields.title.value || "Red Flag",
      },
    ),
  },
});
