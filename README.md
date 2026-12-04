# Underwriting Workbench

Angular implementation of the "Layout and Interface Development" test assignment: a **Dashboard** and an **Account** page in a dark theme, backed by a mock REST API.

- **Live demo:** https://riskdesk-underwriter.vercel.app/
- **Repository:** https://github.com/Aleksandr-Momot/underwriting-workbench
- **Stack:** Angular 22 (standalone components, signals, new control flow), Angular Material (dark theme), RxJS, hand-rolled SVG charts, Express + json-server mock API, Vitest, Playwright, ESLint (angular-eslint).

> Note: Angular 22 ships Vitest as the default unit-test runner, so unit tests use Vitest instead of Karma/Jasmine.

## Run locally

```bash
npm ci
npm run start:all      # API on :3001 + app on :4200
# or separately:
npm run start:api
npm start
```

| Script | Purpose |
| --- | --- |
| `npm test` | Unit tests (Vitest) |
| `npm run e2e` | Playwright happy path (starts API + app if not running) |
| `npm run lint` | ESLint |
| `npm run build` | Production build |
| `npm run seed` | Regenerate `seed.json` deterministically |

## Mock API

`api/app.js` (Express + json-server, in-memory, 250 ms artificial latency). Supports `_page/_limit` pagination with `X-Total-Count`, filters, sorting, `q` search, and `GET /policies/checkunique?policyNo=...` (alias: `/policies/check-unique`). `npx json-server ./seed.json --port 3001` also works for plain CRUD, but without the latency, check-unique and error simulation. Sending `x-force-error: 1` on a write makes it fail with 500 (handy to see optimistic rollback). In production it runs as a Vercel serverless function under `/api`, so **writes are not persisted** across cold starts.

## Architecture

```
src/app
  core/      interceptors (auth, error), guard, api service, role/toast services
  shared/    models, UI primitives, SVG charts, loadResource helper
  features/
    dashboard/  lazy routes, URL-driven list store, work queue, goals, my accounts...
    account/    resolver, stores, policy form/table, communication, page
```

### State management
Signals + small feature-scoped stores (no NgRx; scope doesn't justify it).
- **Dashboard:** the URL query string (`q`, `status`, `segment`, `triage`, `sort`, `order`, `page`, `pageSize`) is the single source of truth, so state is shareable, survives reload and back/forward. Inputs are validated against whitelists.
- **Account:** `AccountStore` (read data) and `PoliciesStore` (list, filter, sort, optimistic mutations) are provided at page level and die with the page. Derived values (`visiblePolicies`, `activePremium`, counts) are `computed`.

### Data fetching, caching, errors
- `loadResource(paramsFn, fetchFn)` wraps `toObservable` + `switchMap`: last request wins (no race conditions), previous data stays visible while reloading, exposes `loading/error/reload`.
- Reference data (goals, news, account by id) is cached with `shareReplay` (`ApiService.getCached`).
- Policy create/update are **optimistic**; on failure only the affected row is rolled back and a message is shown.
- Errors: the HTTP interceptor shows a toast (opt-out via `X-Silent`); components show inline error states with **Retry**. Loading uses skeletons.

### Forms
Reactive form with sync validators (format `POL-###-###`, premium range, date range group validator) and an async, debounced uniqueness validator that tolerates network errors.

### Roles
A Mock Role toggle (Underwriter/Viewer) is stored in `localStorage`. The auth interceptor sends `Bearer mock-token-<role>`. `/account/:id` is guarded: viewers are redirected to the dashboard with a toast. Invalid ids redirect via the resolver.

### Accessibility
Skip link, landmarks, labelled sections, visible focus, `aria-sort` on sortable headers, roving tabindex tabs, arrow-key row navigation, `aria-live` for messages, text alongside colour in status chips.

## Testing
- **Unit (16):** URL query parsing/serialisation, validators (incl. async), sorting, aggregations, threading, error mapping, optimistic create/update rollback in `PoliciesStore`, and a Testing Library component test.
- **E2E (2):** search → open account → add policy; viewer redirected from account page.
- **CI:** GitHub Actions runs lint, tests, build, and e2e.

## AI tools used
This project was built with GitHub Copilot (agent mode) working under my direction.
- **My decisions:** stack and tooling (Angular Material, hand-rolled SVG charts, Playwright, Vercel hosting), scope and priorities, and acceptance of the final result.
- **Copilot:** produced the architecture proposal, the implementation (code, tests, CI config) and this README. Every change was built, linted and tested before being committed.
- **Review:** I reviewed the output and deployed it myself.

## Status
**Done:** all required pages/sections, architecture, forms, optimistic updates, charts, a11y, tests (16 unit + 2 e2e), CI, Vercel deployment.
**Not done / next steps:** persistent backend, real auth, component-level tests for more widgets, pixel-perfect match to the mocks, bundle trimming (initial ~590 kB; Material is the bulk), i18n.
