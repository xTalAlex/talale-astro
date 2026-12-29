# AGENTS.md

## Code conventions

### No early returns

Do not use **early returns**, not even as guard clauses.

- Keep a single exit point per function where possible.
- Prefer `if / else` and linear control flow over intermediate `return` statements.
- Avoid `return` inside loops or conditional branches: assign the result to a variable and return it at the end.
- This applies to functions, methods, callbacks, and components.

### No classes in scripts

Never declare `class` in scripts, including tests and build scripts. Model behavior with plain functions, objects, closures or factory functions instead.

### File length limit

No code or test file may exceed **150 lines** (blank lines and comments included). Split a file by responsibility before it reaches the limit. Never add lines to an existing file already over 150 lines: split it first.

Readability always wins over the line limit: never remove blank lines between functions, JSDoc/comments, or standard formatting just to squeeze under 150 lines. When a file grows, split it by responsibility instead of compressing it.

Vue single-file components (`.vue`) are allowed a small tolerance over the 150-line limit, up to **200 lines** total, because template markup, script and styles share the same file. Keep the script logic compact and still split components that handle multiple independent responsibilities, regardless of line count.

## Framework choice (Astro vs Vue)

Astro is the default; use Vue only for interactive islands. Existing components may be proposed for refactoring (including Astro↔Vue) when there is a concrete improvement in code simplicity, state correctness, maintainability or real client-side weight. State each proposal once with its concrete benefit.

- **Astro**: content, layout, sections, SEO copy, simple local interaction (short `<script>` with `init`/`destroy`).
- **Vue**: state-driven UI (reactive/async data, lists, forms, modals, games), DOM readback/template cloning, or widgets expected to grow. Size is a signal, not a reason on its own: under ~50 lines Astro is usually simpler; above ~100 lines of DOM/state logic Vue is often cleaner.
- **Vue islands are leaves**: one widget, never page layout/routing or wrapping Astro content; keep shells in Astro. If expanding a feature would drag more of the page into Vue or add Vue-only deps to Astro code, isolate just the interactive leaf. Shared state → nanostores (`src/lib`); one-off commands → `emitAppEvent` / `onAppEvent`.
- **Hydration**: `client:visible` / `client:idle` by default, `client:load` only when immediately interactive; `client:only` only when SSR is impossible.
- **Astro-only APIs** (`astro-icon`, `astro:assets`) are unavailable in Vue: wrap in Astro or pass props/URLs; use `unplugin-icons` in Vue.

### Performance budget

Business/sponsored pages (`/services`, `/restyling`, `/cv`, `/iubenda-partner`) are optimized for Core Web Vitals, Lighthouse and Google Ads quality score. Judge client-side weight, not framework: keep content static/server-rendered, prefer HTML/CSS over JS, add no heavy client-side code (Vue islands or large Astro scripts), defer third-party scripts. If an island is strictly required, keep it tiny, leaf, lazily hydrated and outside critical/LCP content. Shared Layout chrome (navbar, notifications, radio, analytics/widgets) counts toward every page's budget.

**Accepted trade-off**: the shared Vue runtime (~30 KB gzip, loaded once per page and lazily via `client:idle`/`client:visible`) is intentional. Never cite Vue runtime/bundle size or CWV/Lighthouse to propose converting existing Vue UI components or Layout chrome to Astro/vanilla/Alpine; that is a settled trade-off, not a finding. Optimize real client-side weight beyond it (third-party scripts, oversized chunks/HLS, unnecessary hydration); propose Astro↔Vue only for concrete code/state benefits.

### New pages and sitemap

When adding a new page or route under `src/pages`, decide whether it must be included in or excluded from the sitemap.

- Private, admin or utility pages that should not be indexed must be added to the exclusion patterns in `src/config/sitemap.js`.
- Update `test/sitemapFilter.test.ts` in the same change so the new page is explicitly covered as included or excluded.
- Keep the sitemap section of `README.md` in sync when exclusions change.

## Testing

### No real HTTP calls in tests

Tests must not perform undesired real HTTP requests (including WordPress GraphQL, IGDB, external APIs or relative API endpoints).

- Mock `fetch`/`globalThis.fetch` when the code under test makes a request.
- Mock modules that perform top-level HTTP requests at import time (for example `@src/data/posts`) so rendering components or pages does not trigger network traffic or content-collection warnings.
- Stub network-dependent dependencies explicitly instead of relying on external services being available.

## Documentation

### Keep README in sync

When changing any area covered by `README.md` — such as available scripts, environment variables, project structure, coding conventions, analytics events, custom events/shared stores, auth flows, testing setup, deployment, or Keystatic configuration — update the relevant README section in the same change with the essential, up-to-date information.
