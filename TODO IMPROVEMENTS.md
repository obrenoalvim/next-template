# TODO IMPROVEMENTS

Sensitive/deferred items found during autonomous improvement passes. Not applied automatically — review before acting.

### Upgrade dependencies with known high/critical CVEs, especially Next.js itself

- **Category:** Dependency
- **What:** `npm audit --audit-level=high` currently reports 22 vulnerabilities (11 moderate, 10 high, 1 critical) against the locked versions in `package-lock.json`. The critical one is in `next@16.2.10` itself and includes advisories for unauthenticated RCE on Windows-hosted servers, unauthenticated RCE in the Image Optimization API (AVIF), middleware/proxy bypass on Turbopack, SSRF in Server Actions and rewrites, and cache-confusion of response bodies. High-severity ones also affect `postcss`, `sharp`, `undici`, `nodemailer`, `js-yaml`, `ip-address`, `fast-uri`, `browserslist`, `nanoid`.
- **Where:** `package.json` / `package-lock.json` (top-level: `next`, `postcss`, `nodemailer`; the rest are transitive).
- **Why:** `.github/workflows/ci.yml`'s `build` job runs `npm audit --audit-level=high` as a hard gate — as currently locked, this step would fail CI on a fresh `npm ci`, meaning the CI badge is likely red right now. This wasn't caught by earlier passes because nobody had run `npm ci` + `npm audit` against this exact lockfile until this pass.
- **Risk:** Bumping `next` is a moderate-to-large change (it's the framework itself — App Router/Turbopack behavior, `output: "standalone"`, image optimization, middleware/proxy semantics could all shift) and needs a real test pass (`npm test`, `npm run build`, `npm run test:e2e`, manual smoke test) before merging, not a blind `npm audit fix --force`. Explicitly out of scope for an autonomous pass per the "no dependency upgrades" instruction.
- **Effort:** Medium (mostly `next`; the rest are `npm audit fix` after that, then a full test run).

### Admin page has two hardcoded, untranslated strings

- **Category:** UI-UX
- **What:** The admin users table renders `user.banned ? "yes" : "no"` as literal English strings instead of going through `next-intl`.
- **Where:** `src/app/[locale]/admin/page.tsx:39`.
- **Why:** Every other user-facing string in the app is translated via `messages/en.json` / `messages/pt.json` (see the `admin` namespace, which already has `title`/`subtitle`/`email`/`role`/`banned` but no `yes`/`no`); this row is the one exception, so a Portuguese-locale admin sees English "yes"/"no" in an otherwise fully localized table.
- **Risk:** Low — needs two new translation keys added to both locale files plus a one-line swap in the page.
- **Effort:** Low.
