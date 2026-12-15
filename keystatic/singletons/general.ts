import { fields, singleton } from "@keystatic/core";

export const general = singleton({
  label: "Impostazioni Generali",
  path: "src/config/general",
  format: { data: "json" },
  schema: {
    url: fields.url({
      label: "URL",
    }),
    title: fields.text({
      label: "Titolo",
    }),
    subtitle: fields.text({
      label: "Sottotitolo",
    }),
    motto: fields.text({
      label: "Motto",
    }),
    description: fields.text({
      label: "Descrizione",
      multiline: true,
    }),
    priceRange: fields.text({
      label: "Fascia di prezzo",
      description: "Es. € , €€ o €€€. Usato per JSON-LD.",
    }),
    cta: fields.text({
      label: "CTA",
    }),
    biography: fields.text({
      label: "Biografia",
      multiline: true,
    }),
    jobTitle: fields.text({
      label: "Ruolo professionale",
      description:
        "Es. Sviluppatore Web Freelance. Usato per JSON-LD e llms.txt.",
    }),
    birthYear: fields.integer({
      label: "Anno di nascita",
      description: "Usato come birthDate nello schema Person (JSON-LD).",
    }),
    email: fields.text({
      label: "Email",
      validation: {
        isRequired: true,
      },
    }),
    phone: fields.text({
      label: "Telefono",
      description: "Numero senza prefisso internazionale.",
    }),
    waUrl: fields.url({
      label: "WhatsApp URL",
    }),
    address: fields.object(
      {
        streetAddress: fields.text({
          label: "Indirizzo",
          description: "Via e numero civico",
        }),
        addressLocality: fields.text({
          label: "Città",
        }),
        addressRegion: fields.text({
          label: "Provincia",
          description: "Sigla a 2 lettere (es. VA)",
        }),
        postalCode: fields.text({
          label: "CAP",
        }),
        addressCountry: fields.text({
          label: "Paese",
          description: "Codice ISO a 2 lettere (es. IT)",
        }),
      },
      {
        label: "Sede",
        description: "Indirizzo della sede, usato per JSON-LD e llms.txt.",
      },
    ),
    geo: fields.object(
      {
        latitude: fields.number({
          label: "Latitudine",
        }),
        longitude: fields.number({
          label: "Longitudine",
        }),
      },
      {
        label: "Coordinate geografiche",
        description: "Usate per lo schema GeoCoordinates (JSON-LD).",
      },
    ),
    areaServed: fields.array(fields.text({ label: "Area" }), {
      label: "Aree servite",
      description: "Elenco delle aree geografiche servite.",
      itemLabel: (props) => props.value,
    }),
    social: fields.object(
      {
        github: fields.url({
          label: "GitHub",
        }),
      },
      {
        label: "Social",
        description: "Profili social, usati come sameAs nel JSON-LD.",
      },
    ),
    googleMaps: fields.object(
      {
        title: fields.text({
          label: "Title",
        }),
        url: fields.url({
          label: "URL",
        }),
      },
      {
        label: "Google Maps",
        description: "Impostazioni per l'integrazione Google Maps",
      },
    ),
    googleCalendar: fields.object(
      {
        url: fields.url({
          label: "URL",
        }),
        cta: fields.text({
          label: "CTA",
        }),
      },
      {
        label: "Google Calendar",
        description: "Impostazioni per il bottone di prenotazione calendario",
      },
    ),
    zight: fields.object({
      requestLink: fields.url({
        label: "Request Link",
      }),
    }),
    messagebox: fields.object(
      {
        placeholder: fields.text({
          label: "Placeholder",
        }),
        success: fields.text({
          label: "Conferma",
        }),
        error: fields.text({
          label: "Errore",
        }),
      },
      {
        label: "Messagebox",
        description: "Testi per il form di contatto",
      },
    ),
    blog: fields.object(
      {
        url: fields.url({
          label: "URL",
        }),
        category: fields.text({
          label: "Categoria",
        }),
      },
      {
        label: "Blog",
        description: "Impostazioni per l'integrazione del blog esterno",
      },
    ),
    igdb: fields.object(
      {
        console: fields.text({
          label: "Console",
        }),
        dateFromNMonths: fields.integer({
          label: "Offset Data (Da)",
          description: "Numero di mesi rispetto alla data di deploy",
        }),
        dateToNMonths: fields.integer({
          label: "Offset Data (A)",
          description: "Numero di mesi rispetto alla data di deploy",
        }),
        gamesPerPage: fields.integer({
          label: "Giochi per Pagina",
          validation: { min: 1 },
        }),
      },
      {
        label: "IGDB",
        description: "Impostazioni per la sezione giochi Nintendo Switch",
      },
    ),
    netlifyStatusBadgeUrl: fields.url({
      label: "Deploy Status Badge URL",
      description: "Netlify deploy status badge URL",
    }),
  },
});
