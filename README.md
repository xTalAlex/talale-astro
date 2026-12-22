<div align="center">

<img src="https://talale.it/icon.png" alt="talale.it icon" width="32" height="32" style="vertical-align: middle;">

# talale.it

[![Netlify Status](https://api.netlify.com/api/v1/badges/3185917a-f914-4861-b074-275c43b204ef/deploy-status)](https://app.netlify.com/sites/talale/deploys)
[![Built with Astro](https://astro.badg.es/v2/built-with-astro/tiny.svg)](https://astro.build)

_Personal website & portfolio built with modern web technologies_

[🌐 Live](https://talale.it) • [📝 Report Bug](https://github.com/xTalAlex/talale-astro/issues)

</div>

---

## 📋 Table of Contents

- [Tech Stack](#-tech-stack)
- [Features](#-features)
- [Development](#-development)
- [Coding Conventions](#-coding-conventions)
- [Content Management](#-content-management)
- [Analytics Events](#-analytics-events)
- [Custom Events](#-custom-events)
- [Roadmap](#-roadmap)
- [Known Issues](#-known-issues)

## 🛠️ Tech Stack

- **Framework:** [Astro](https://astro.build) (with Vue integration, Markdoc; React is only used internally by Keystatic)
- **Language:** TypeScript
- **Styling:** Tailwind CSS v4 + DaisyUI + Custom CSS
- **Icons:** `astro-icon` in Astro components, `unplugin-icons` in Vue islands (Pixelarticons icons available from `@iconify-json/pixelarticons` at build time)
- **Auth:** [Better Auth](https://better-auth.com) (Email/Password, Google OAuth)
- **ORM:** [Prisma](https://www.prisma.io) (PostgreSQL, `@prisma/adapter-pg`)
- **Email:** [Mailtrap](https://mailtrap.io) (HTTP API via `fetch`)
- **Analytics:** Google Analytics / Google Tag Manager
- **Interactive graphics:** Pixi.js, hls.js, canvas-confetti
- **Screen recording:** [@talale/screen-recorder](https://github.com/xTalAlex/screen-recorder) (WebCodecs + mediabunny, MediaRecorder fallback), uploads to Supabase Storage
- **Deployment:** Netlify (`@astrojs/netlify`)
- **Testing:** Vitest + happy-dom (SSR environment for Astro Container API tests, client environment for mounted Vue components)
- **Headless CMS:** [Keystatic](https://keystatic.com) — local + GitHub-backed content editing via [`keystatic.config.tsx`](./keystatic.config.tsx), mounted at `/keystatic`

## ✨ Features

- 📱 Fully responsive design
- 🎨 Dark/Light theme switching
- 📝 Blog with local posts collection and RSS feed
- 🔎 Site search index (`/searchindex.json`)
- 🎮 Interactive mini-games (Minesweeper with leaderboard, Pitch Detection, Pixi Train, Surprise fireworks)
- 🎯 Nintendo Switch games catalog & wishlist (IGDB-backed)
- 📻 Web Radio integration (HLS)
- 🗺️ Interactive map
- 👤 User authentication & profiles (email/password, Google OAuth)
- 🔑 Password reset flow
- 💬 Live chat integration (Tawkto)
- 📧 Contact forms with Google Analytics tracking
- 🎥 Contact form screen recording (screen + audio, max 10 minutes, Supabase Storage)
- 🚀 SEO setup (sitemap, JSON-LD structured data, `llms.txt`, `robots.txt`)
- 💼 Business pages (`/services`, `/restyling`, `/cv`, `/iubenda-partner`)

## 💻 Development

### Prerequisites

- Node.js 22.23.4+ (ESM project, `"type": "module"`)
- A PostgreSQL database (Supabase is used in production)

### Getting Started

```bash
npm install                 # also runs `prisma generate` via postinstall
cp .env.example .env        # then fill in the required values
npx prisma migrate dev      # apply migrations in development
npm run dev                 # start the dev server at http://localhost:4321
```

### Environment Variables

All variables live in `.env` (see [`.env.example`](./.env.example)).

| Variable                                                                                                                  | Purpose                                                                                     |
| ------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------- |
| `DATABASE_URL`                                                                                                            | PostgreSQL connection string (pooled) used by the app at runtime                            |
| `DIRECT_URL`                                                                                                              | Direct PostgreSQL connection used by Prisma migrations (`prisma.config.ts`)                 |
| `BETTER_AUTH_URL`                                                                                                         | Public base URL for Better Auth (e.g. `http://localhost:4321` in dev)                       |
| `BETTER_AUTH_SECRET`                                                                                                      | Secret used by Better Auth to sign sessions/tokens                                          |
| `GOOGLE_AUTH_CLIENT_ID` / `GOOGLE_AUTH_CLIENT_SECRET`                                                                     | Google OAuth credentials                                                                    |
| `MAILTRAP_API_TOKEN` / `MAILTRAP_SENDER_EMAIL` / `MAILTRAP_SENDER_NAME`                                                   | Transactional email (verification, password reset)                                          |
| `IGDB_CLIENT` / `IGDB_SECRET` / `IGDB_ENDPOINT`                                                                           | IGDB API credentials for the games catalog (endpoint defaults to `https://api.igdb.com/v4`) |
| `GOOGLE_TAG_MANAGER_ID`                                                                                                   | GTM container ID (optional, analytics disabled when empty)                                  |
| `IUBENDA_SITE_ID` / `IUBENDA_POLICY_ID`                                                                                   | Iubenda cookie/consent integration (optional)                                               |
| `TAWKTO_WIDGET_URL` / `TAWKTO_SECRET_KEY`                                                                                 | Tawkto chat widget and HMAC hash endpoint (`TAWKTO_API_KEY` also listed in `.env.example`)  |
| `SUPABASE_PROJECT_ID`                                                                                                     | Supabase project id used to derive the Storage API URL (server-side)                        |
| `SUPABASE_SECRET`                                                                                                         | Supabase secret key (`sb_secret_...`) for Storage signed uploads/validation (server-side)   |
| `SUPABASE_BUCKET`                                                                                                         | Supabase Storage bucket for screen recordings (e.g. `box`)                                  |
| `KEYSTATIC_GITHUB_CLIENT_ID` / `KEYSTATIC_GITHUB_CLIENT_SECRET` / `KEYSTATIC_SECRET` / `PUBLIC_KEYSTATIC_GITHUB_APP_SLUG` | GitHub storage for Keystatic in production                                                  |
| `SENTRY_AUTH_TOKEN`                                                                                                       | Optional Sentry auth token (listed in `.env.example`)                                       |

### Database (Prisma)

- Schema: [`prisma/schema.prisma`](./prisma/schema.prisma); migrations in [`prisma/migrations`](./prisma/migrations).
- The generated client is written to `prisma/generated` (regenerated on `postinstall`).
- `DIRECT_URL` is used by [`prisma.config.ts`](./prisma.config.ts) for migration commands.
- Common commands: `npx prisma migrate dev`, `npx prisma migrate deploy`, `npx prisma studio`, or via the `npm run prisma` wrapper.

### Screen recordings (Supabase Storage)

- Capture, audio mixing and encoding live in the external [`@talale/screen-recorder`](https://github.com/xTalAlex/screen-recorder) package: it captures screen + microphone/system audio with `getDisplayMedia`/`getUserMedia`, mixes audio via `AudioContext`, and encodes with WebCodecs + mediabunny (WebM VP9/Opus with quality `high`, 15 fps, 720p max, keyframe every 5 s, Opus 48 kbps mono; MediaRecorder fallback for browsers without WebCodecs). `useScreenRecorder` passes the app limits (`MAX_SCREEN_RECORDING_DURATION_MS` = 10 minutes, `SCREEN_RECORDING_SIZE_BUDGET_BYTES` = 50 MB) so recording auto-stops at 10 minutes or when encoded payload reaches 90% of the budget. `ScreenRecorder.vue`, `ScreenRecorderSetup.vue` and `ScreenRecorderPreview.vue` are the contact-form UI; site-specific composables, upload and validation stay in `src/lib/screenRecording/`.
- Upload flow: `POST /api/screen-recordings` validates metadata, applies an hourly per-IP rate limit (hashed IP), associates logged-in users via Better Auth, creates a `pending` `ScreenRecording` row and returns a Supabase signed upload URL; the browser `PUT`s the blob directly to Storage with progress; `POST /api/screen-recordings/:id/complete` verifies the stored object size/MIME, marks it `ready` (or deletes it and marks `rejected`) and returns the public unlisted URL, appended to the message via the `videoRecorded` event. Client upload errors are mapped to Italian messages in `src/lib/screenRecording/upload.ts`.
- Database: Prisma model `ScreenRecording` (`screen_recording` table) with `userId`, `title` (max 200 chars), `path`, `mimeType`, `sizeBytes`, `durationMs`, `status` (`pending`/`ready`/`rejected`), `ipHash`, `createdAt`, `updatedAt`, CHECK constraints and indexes; queries live in `src/lib/database/screenRecording.js`. Row Level Security is enabled (no policies) on all `public` tables; the app accesses the DB server-side via Prisma.
- Storage bucket: `SUPABASE_BUCKET` (e.g. `box`), public/unlisted, allowed MIME types `video/webm` and `video/mp4`, file size limit under the Supabase Free 50 MB cap (code limit 47 MB, DB CHECK `<= 49283072`). Env: `SUPABASE_PROJECT_ID`, `SUPABASE_SECRET`, `SUPABASE_BUCKET` (S3 keys/region not needed).

### Available Scripts

```bash
npm run dev          # Start development server
npm run build        # Build for production (remote mode)
npm run preview      # Preview production build
npm run astro        # Run Astro CLI commands
npm run test         # Run unit tests with Vitest (watch mode)
npm run lint         # Lint code with ESLint
npm run prettier     # Format code with Prettier
npm run check        # Check Astro project for errors
npm run prisma       # Run Prisma CLI commands
```

### Testing

```bash
npm run test -- --run   # Run tests once
```

- Astro components and client scripts are tested through `test/environments/happyDomSsr.ts` (Astro Container API SSR transform).
- Tests that mount Vue components opt into the client transform with the `// @vitest-environment happy-dom` docblock.

### Project Structure

```
├── src/
│   ├── components/     # Astro & Vue components
│   │   └── vue/        # Vue islands (auth, radio, wishlist, minesweeper…)
│   ├── layouts/        # Page layouts
│   ├── pages/          # Route pages & API endpoints (src/pages/api)
│   ├── scripts/        # Client-side scripts (minesweeper, pixiTrain, forms…)
│   ├── content/        # Keystatic-managed content (projects, posts)
│   ├── data/           # Static data, games catalog, radio stations, ads, LLM context
│   ├── config/         # Site & freelance configuration (Keystatic singletons)
│   ├── lib/            # Utilities, composables, nanostores & client actions
│   └── assets/         # Static assets
├── keystatic/          # Keystatic collections, singletons, navigation & shared fields
├── prisma/             # Prisma schema, migrations & generated client
├── public/             # Public static files (uploads, images, robots.txt)
└── test/               # Vitest test files
```

### Deployment

- Deployed on **Netlify** with `@astrojs/netlify` (`astro build --remote`); the build environment requires Node.js 22.23.4+.
- [`netlify.toml`](./netlify.toml) redirects `/admin` → `/keystatic` and `/nintendo-switch/` → `/nintendo-switch/1/`.
- `sitemap` excludes admin/private routes (`/keystatic`, `/profile`, `/reset-password`, cookie/privacy policies, paginated Nintendo Switch pages).
- In production Keystatic uses GitHub storage (`xTalAlex/talale-astro`).

## 📐 Coding Conventions

| Element                          | Convention               | Example          |
| -------------------------------- | ------------------------ | ---------------- |
| Variables, Functions, Properties | `camelCase`              | `getUserData()`  |
| Immutable Constants              | `SNAKE_UPPERCASE`        | `API_BASE_URL`   |
| Prisma / DB fields               | `camelCase`              | `emailVerified`  |
| DB table names (`@@map`)         | `snake_case`             | `wishlist_item`  |
| HTML IDs                         | `kebab-case`             | `user-profile`   |
| JS Events                        | `camelCase`              | `quickSearch`    |
| Vue components                   | `PascalCase`, multi-word | `UserUpdateForm` |

### Astro vs Vue

- **Astro is the default** for content, layout, sections and simple interactions.
- **Vue islands are leaves** for stateful widgets (reactive UI, async data, forms, modals); Astro composes the page and decides hydration (`client:visible` / `client:idle` by default, `client:load` only when needed immediately).
- **Business/sponsored pages** (`/services`, `/restyling`, `/cv`, `/iubenda-partner`) must stay lightweight for Core Web Vitals, Lighthouse and Google Ads scores: avoid heavy client-side JS (Vue islands or large Astro scripts); only tiny, lazy leaf islands when strictly necessary.
- **Vue runtime cost is accepted**: the shared runtime (~30 KB gzip, loaded once per page and lazily by islands) is not a reason to convert Vue UI components or Layout chrome to Astro/vanilla/Alpine for bundle or CWV reasons; optimize real client-side weight (third-party, oversized chunks, hydration) instead.
- **Refactors are welcome when concrete**: existing components may be proposed for refactoring when it improves simplicity, state correctness or real performance; state the benefit once and don't repeat a declined proposal.
- See [`AGENTS.md`](./AGENTS.md#framework-choice-astro-vs-vue) for the full decision guide.

## 📝 Content Management

Long-form content (projects, blog posts, site settings, ads, LLM context) is managed through [Keystatic](https://keystatic.com), mounted as an Astro integration and accessible at [`/keystatic`](http://localhost:4321/keystatic) during local development.

- **Configuration:** [`keystatic.config.tsx`](./keystatic.config.tsx) wires modular schemas from [`keystatic/`](./keystatic): collections (`projects`, `posts`) and singletons (`general`, `freelance`, `llmsContext`, `ads`).
- **Storage:**
  - Local (`kind: "local"`) in development — edits write directly to files under `src/content/` (projects, posts), `src/config/` (`general.json`, `freelance.json`) and `src/data/` (`ads.json`, `markdown/llms-context.md`).
  - GitHub (`kind: "github"`) in production — edits open commits/PRs against `xTalAlex/talale-astro`.
- **Media:** uploads are written to `public/uploads/` (blog covers in `public/uploads/blog/`) and referenced via `/uploads/...` public paths.
- **Authoring formats:** project and post bodies are authored with the Markdoc editor (`format: { contentField: "content" }`, saved as Markdown); structured fields use Keystatic's typed fields API.

See [Known Issues → Keystatic Limitations](#keystatic-limitations) for current caveats.

## 📊 Analytics Events

### Google Analytics Events

| Event                      | Description                                                                                                                | Parameters                                         |
| -------------------------- | -------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------- |
| `generate_lead`            | Form submission tracking                                                                                                   | `form_name`: `messagebox` \| `tawkto_offline_form` |
| `chat_start`               | Tawkto chat message sent                                                                                                   | -                                                  |
| `calendar_meeting_created` | Google Calendar booking — sent **server-side via Zapier** (GA4 Measurement Protocol), not from the browser                 | -                                                  |
| `calendar_open`            | Click on the Google Calendar contact link (micro-conversion)                                                               | -                                                  |
| `contact_link_click`       | Contact button clicks (WhatsApp, Email) — split into derived events `whatsapp_click` and `email_click` in Google Analytics | `contact_method`: `whatsapp` \| `email`            |
| `game_won`                 | Minesweeper game won                                                                                                       | -                                                  |
| `game_lost`                | Minesweeper game lost                                                                                                      | -                                                  |
| `radio_play`               | Radio station played                                                                                                       | `radio_name`                                       |

#### GTM Setup

1. **Data Layer Variables** — create one DLV per parameter key:

   | Data Layer Variable Name | GTM Variable Name      |
   | ------------------------ | ---------------------- |
   | `form_name`              | `DLV - form_name`      |
   | `contact_method`         | `DLV - contact_method` |
   | `radio_name`             | `DLV - radio_name`     |

2. **Trigger** — Custom Event with regex matching enabled:
   ```
   generate_lead|chat_start|calendar_open|contact_link_click|game_won|game_lost|radio_play
   ```
3. **GA4 Event Tag** — event name `{{Event}}`, parameters:

   | Parameter name   | Value                      |
   | ---------------- | -------------------------- |
   | `form_name`      | `{{DLV - form_name}}`      |
   | `contact_method` | `{{DLV - contact_method}}` |
   | `radio_name`     | `{{DLV - radio_name}}`     |

   Triggered by the catch-all trigger above. Missing parameters resolve to `undefined` and are omitted by GA4 automatically.

#### Adding a new event

1. Push the event from the component via `window.dataLayerPush({ event: "my_new_event" })`.
2. Add the event name to the trigger regex (Step 2).
3. Add a row to the table above and verify in GTM Preview / GA4 DebugView.

#### Adding a new parameter

1. Add the parameter to the `dataLayerPush()` call in the component.
2. Create a DLV in GTM for the new key (Step 1).
3. Add the parameter to the GA4 Event tag (Step 3).
4. Update the table above.

## 🎯 Custom Events

### Typed DOM Events

One-off events exchanged between islands and third-party scripts are defined in
[`src/lib/appEvents.ts`](./src/lib/appEvents.ts) and use the `emitAppEvent` /
`onAppEvent` helpers.

| Event            | Description                           | Detail                        | Producer / Consumer                                        |
| ---------------- | ------------------------------------- | ----------------------------- | ---------------------------------------------------------- |
| `quickSearch`    | Quick-search a game from the wishlist | `string` (slug / search text) | `WishList.vue` → `scripts/gamesSearchbar.ts`               |
| `refreshRanking` | Refresh Minesweeper leaderboard       | `undefined`                   | `scripts/minesweeper/result.ts` → `MinesweeperRanking.vue` |
| `videoRecorded`  | Screen recording upload completed     | `{ shareUrl }`                | `ScreenRecorder.vue` → `scripts/messageBox.ts`             |
| `tawktoLoaded`   | Tawkto widget script loaded           | `undefined`                   | inline Tawkto script → `TawktoWidget.astro`                |

### Shared State & Actions

State shared between components and islands lives in nanostores:

| Store / Module                 | Exports                                                                                          |
| ------------------------------ | ------------------------------------------------------------------------------------------------ |
| `src/lib/notificationStore.ts` | `notification`, `notify()`, `clearNotification()`, `normalizeNotificationStyle()`                |
| `src/lib/loginModalStore.ts`   | `loginModalOpen`, `openLoginModal()`, `closeLoginModal()`                                        |
| `src/lib/authStore.js`         | `isLogged`, `isAuthLoading`, `userInfo`, `refreshSession()`                                      |
| `src/lib/authActions.ts`       | `loginWithEmail()`, `loginWithGoogle()`, `requestPasswordReset()`, `resetPassword()`, `logout()` |
| `src/lib/wishlistStore.js`     | `wishlist`, `addWishlistItem()`, `removeWishlistItem()`, `loadWishlist()`                        |

Rules of thumb:

- shared state → nanostores + actions in `src/lib`;
- one-off commands between islands → `emitAppEvent` / `onAppEvent`;
- avoid dispatching raw `CustomEvent`s: register events in `AppEvents` and use `emitAppEvent` / `onAppEvent`;

## 🗺️ Roadmap

- [ ] **eBay API Integration** - Display product listings
- [ ] **E-commerce Template** - Integration with Crystallize
- [ ] **Throttling wishlist DB operations** - Avoid DB calls spam
- [ ] **IGDB backend API** - Handle operations via API endpoints
- [ ] **Digimon API** - For fun

## ⚠️ Known Issues

### Keystatic Limitations

Current pain points with the [Keystatic](https://keystatic.com) integration that may require workarounds or future migration:

- **No media gallery** — uploaded assets cannot be browsed or reused across entries from a centralized library.
- **No custom file names** — uploaded media files keep their original names; there is no built-in way to enforce a custom naming convention (e.g. slug-based).
- **No per-collection preview images** — the collection list view does not support a thumbnail/preview image field for entries.
- **RichEditor stored as JSON** — the new `fields.mdx`/`fields.markdoc` rich editors persist content as JSON; the legacy `fields.document` field is deprecated and structured content cannot be authored as plain Markdown.

---

<div align="center">

Made by [xTalAlex](https://github.com/xTalAlex)

</div>
