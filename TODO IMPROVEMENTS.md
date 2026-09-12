# TODO IMPROVEMENTS

Sensitive/deferred items found during autonomous improvement passes. Not applied automatically — review before acting.

### ~~Upgrade dependencies with known high/critical CVEs, especially Next.js itself~~ — RESOLVED 2026-09-12

- **Category:** Dependency
- **What was done:** `npm audit fix` (via a working npm to route around an npm 10.9.2 arborist crash) resolved 15 of the 22 findings, then `next` and `eslint-config-next` were bumped from `16.2.10` to `16.3.5` (patch release within the already-adopted v16 line, no breaking-change migration needed), which pulled in patched `postcss` and `sharp` and closed the critical unauthenticated-RCE and all 10 high-severity advisories.
- **Verification:** `tsc --noEmit`, `eslint .`, `prettier --check .`, `vitest run`, and `next build` (with CI's placeholder env vars) all pass clean on `next@16.3.5`. Playwright e2e was not run locally (no Docker/Postgres available in this environment) — CI's `e2e` job will exercise it with its own Postgres service.
- **Remaining:** `npm audit` now reports 4 moderate findings, all the same `esbuild` advisory nested under `drizzle-kit` (dev-only CLI migration tool, not shipped to the app or server runtime) via `@esbuild-kit/core-utils`/`@esbuild-kit/esm-loader`. No non-breaking fix exists yet — `npm audit fix --force` would downgrade `drizzle-kit` to `0.18.1`, an actual regression from the current `0.31.10`. Revisit when `drizzle-kit` ships a 1.0 stable that drops the esbuild-kit chain.

### Admin page has two hardcoded, untranslated strings

- **Category:** UI-UX
- **What:** The admin users table renders `user.banned ? "yes" : "no"` as literal English strings instead of going through `next-intl`.
- **Where:** `src/app/[locale]/admin/page.tsx:39`.
- **Why:** Every other user-facing string in the app is translated via `messages/en.json` / `messages/pt.json` (see the `admin` namespace, which already has `title`/`subtitle`/`email`/`role`/`banned` but no `yes`/`no`); this row is the one exception, so a Portuguese-locale admin sees English "yes"/"no" in an otherwise fully localized table.
- **Risk:** Low — needs two new translation keys added to both locale files plus a one-line swap in the page.
- **Effort:** Low.
