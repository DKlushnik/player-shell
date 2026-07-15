# player-shell

Minimal multi-tenant frontend architecture: one shell app, one brand theme
package, one shared UI-primitives package.

```
player-shell/
  apps/
    player-shell/           Next.js (App Router, TypeScript) shell app
  themes/
    theme-tenant-alpha/     Brand theme package (color tokens + components, no logic)
  common/                   Shared presentational primitives (View, Text)
  ARCHITECTURE.md           Shell vs theme vs common boundaries
  DECISIONS.md              Key decisions and trade-offs
```

## Run it

Requires Node 20+ and pnpm 10+ (the repo is a pnpm workspace; see
`pnpm-workspace.yaml`).

```bash
pnpm install        # installs all three workspace packages from the repo root
pnpm dev             # starts apps/player-shell on http://localhost:3000
```

Other scripts (proxy into the relevant workspace package via `pnpm --filter`):

```bash
pnpm build           # production build of the shell
pnpm start           # serve the production build
pnpm lint            # eslint
pnpm test            # vitest
pnpm story           # Ladle dev server for the theme package's components
pnpm story:build     # static Ladle build (themes/theme-tenant-alpha/build)
```

## Try the multi-tenant behaviour

- **Fallback theme**: `http://localhost:3000/`
- **Tenant Alpha theme**: click "Try switching brands" on the home page, or
  visit `http://localhost:3000/?brand=tenant-alpha` directly. The same toggle
  is available from the badge in the top navigation on every page.

The query param is a stand-in for how a real deployment would resolve a
tenant (subdomain, custom domain, or session cookie) — see
[ARCHITECTURE.md](ARCHITECTURE.md) and [DECISIONS.md](DECISIONS.md). Switching
brands only changes the `data-brand` attribute the theme boundary sets and
which CSS custom properties resolve; no page or component code changes.

## Demo accounts (`/auth/login`)

All mock accounts use password `password123`.

| Email                          | Demonstrates                            |
| ------------------------------- | ---------------------------------------- |
| `demo@tenant-alpha.example`     | Populated billing summary (ready state)  |
| `empty@tenant-alpha.example`    | Empty state (no invoices)                |
| `error@tenant-alpha.example`    | Error state (billing service failure)    |

Any other email/password combination fails validation with an auth error, so
you can also see the login form's own error state.

## What's implemented

- **`TenantContext`** (`brandId`, `locale`, `currency`) resolved from URL
  query params and persisted per tab via `sessionStorage`, exposed through
  `useTenant()`.
- **`identityApi` / `billingApi` adapters** — pages depend only on their
  interfaces (`src/api/types.ts`); the mock implementations are swapped in
  from a single file each (`src/api/identityApi.ts`, `src/api/billingApi.ts`).
- **Server state on TanStack React Query** (`src/api/hooks.ts`):
  `useBillingSummary` (query), `useSubmitPayment` (mutation that appends the
  new payment to the cached summary), `useLogin` (mutation).
- **Loading / error / empty states** on `/account/billing`, driven by the
  query's status against the mock API's deterministic demo accounts above.
- **A reusable validation engine** (`useField` + composable validators +
  i18n-backed error messages) that a single `Input` component owns end to
  end — pages only declare fields and read their values.
- **Container/hook split** — every page/component that has behaviour ships a
  paired `usePageName` hook holding all state, effects and handlers; the
  `.tsx` file is presentation only.
- **i18n** via i18next/react-i18next, language derived from
  `TenantContext.locale`.
- **BEM-named, colocated CSS Modules** — no page or component styles live in
  a shared stylesheet beyond a small set of app-wide utility classes.
- **Theme boundary**: only `src/theme/ThemeBoundary.tsx` may import a theme
  package's `tokens.css`; enforced by an ESLint `no-restricted-imports` rule.
- **Ladle** component workshop for the theme package's `BrandButton` and
  `BrandCard` (`pnpm story`).
- **Vitest** unit tests for the validation engine, the `Input` component, and
  the login/billing container hooks (including the payment → cache-update
  behaviour).
