# Architecture

## Overview

Three packages, two boundaries:

- **`apps/player-shell`** — the product. Routing, tenant/session state, API
  calls, validation, page composition. This is where business logic lives.
- **`themes/theme-tenant-alpha`** — a brand's visual identity. Color tokens
  and a couple of presentational React components. No fetch calls, no
  routing, no app state, no validation logic, no layout/typography opinions.
- **`common`** — small, brand-agnostic, business-logic-free UI primitives
  (`View`, `Text`) that the shell (and only the shell) composes into its own
  components. It is not a design system and it is not consumed by the theme
  package — see "Why the theme package doesn't use `common`" below.

A theme package is meant to be swappable per tenant and disposable — a
second team could own `themes/theme-tenant-beta` without ever touching
`apps/player-shell` or `common`. The shell is meant to be brand-agnostic — it
must run correctly with zero tenant themes installed.

## The shell (`apps/player-shell`)

```
src/
  api/            IdentityApi / BillingApi interfaces + swappable adapters
    mocks/        Mock implementations used until a real backend exists
    hooks.ts       React Query hooks wrapping the adapters
  tenant/         TenantContext (brandId, locale, currency)
  session/        SessionContext (logged-in user, backed by sessionStorage)
  theme/          ThemeBoundary — the only file allowed to import theme CSS
  query/          QueryProvider (per-instance QueryClient)
  i18n/           i18next config + provider synced to TenantContext.locale
  hooks/          useField — the shared form-field/validation engine
  utilities/      Pure helpers (formatMoney, errorMessage, validators, i18n message mapping)
  components/
    Input/         The one component that owns field rendering + validation UI
    TopNav/
  app/            Next.js App Router pages
    page.tsx                  Home
    useHomePage.ts             Home's logic
    auth/login/page.tsx        Login (presentation only)
    auth/login/useLoginPage.ts Login's logic
    account/billing/page.tsx   Billing (presentation only)
    account/billing/useBillingPage.ts Billing's logic
```

### Container/hook pattern

Every page or component that has behaviour is split into two files:

- `ComponentName.tsx` — JSX only. It destructures everything it needs from
  `useComponentName()` and renders it.
- `useComponentName.ts` — the container. Owns `useState`, effects, React
  Query calls, navigation, and returns a flat object of values and handlers.

This keeps components trivially readable (and, incidentally, trivially
testable at the hook level without mounting DOM) and gives every page/feature
the exact same shape, which is what makes onboarding a second engineer fast:
find `useX.ts` next to `X.tsx`, that's where the logic is.

### Tenant resolution

`src/tenant/resolveTenant.ts` maps the current URL's `?brand=` (and
`?locale=`, `?currency=`) query params to a `TenantState`. This is a
placeholder for whatever a real deployment would use — subdomain
(`alpha.example.com`), custom domain, or a signed cookie set at login — the
rest of the app only ever consumes the resolved `TenantState` via
`TenantContext`, so swapping the resolution strategy touches one file.

Whenever `?brand=` is present, `TenantProvider` treats it as authoritative
and persists it (`src/tenant/tenantStore.ts`, a small `sessionStorage`-backed
store read via `useSyncExternalStore`) so the tenant survives client-side
navigation to routes that don't repeat the query param. The top nav's theme
toggle (`useTopNav`) flips it with `router.replace(?brand=...)`.

### API adapters

`src/api/types.ts` defines `IdentityApi` and `BillingApi` as interfaces.
`src/api/identityApi.ts` and `src/api/billingApi.ts` each export a single
constant (`identityApi`, `billingApi`) typed against the interface, backed
today by an in-memory mock (`src/api/mocks/*`). Pointing the app at a real
backend means changing the implementation behind those two constants —
nothing above them changes.

### Server state (React Query)

Pages don't call the adapters directly; they call React Query hooks in
`src/api/hooks.ts` — `useBillingSummary` (query) and `useSubmitPayment`
(mutation). On a successful payment, the mutation doesn't just invalidate and
refetch — it appends the new invoice, bumps the balance, and sets
`currentPlanAmount` to the amount just paid, all in one `queryClient.setQueryData`
call, so both the invoice list and the plan-selection state (see "Subscription
plans" below) update immediately without a round-trip. `useLogin` wraps
`identityApi.login`. Retries are off, so the deterministic `error@` demo
account fails fast instead of retrying behind a spinner.

### Subscription plans

`/account/billing`'s payment form is a fixed set of tiers
(`SUBSCRIPTION_PLANS` in `useBillingPage.ts`), not a free-form amount. Each
`BillingSummary` carries `currentPlanAmount` (`null` if the account has none
yet); a tier is disabled once its price is at or below that value, so the
form only ever offers an upgrade. `useBillingPage` auto-selects the first
still-enabled tier whenever `currentPlanAmount` changes (on load, and again
right after a payment succeeds), and `isPayDisabled`/`handlePay` re-check the
same rule independently of the radio's own `disabled` attribute — the
UI-level disable and the submit-level guard are two separate checks against
one source of truth, not one gating the other.

### The validation engine

`src/hooks/useField.ts` exports a generic `useField<T>()` hook — the state
for one form field: `value`, `touched`, the current `issue`, plus
`setValue`/`validate`/`reset`. A `Validator<T>` (`src/utilities/validation/validators.ts`)
is a pure function `(value) => { code, params } | undefined` — it returns an
error **code**, never text. `src/utilities/validation/messages.ts` maps a
code to a localized string via i18next (`validation.<code>` keys in
`src/i18n/locales/en.json`).

`src/components/Input/Input.tsx` is the single component that wires a
`Field` to an actual `<input>`: it renders the label, binds `value`/`onChange`
(or, for `type="radio"`, `checked`/`onChange` against a shared field), and
renders the localized error when `field.issue` is set. A page's `useX`
hook only has to declare fields with `useField({ validators: [...] })` and
call `validateAll([...])` on submit — no per-page error-string plumbing.

### Session

`SessionContext` wraps `sessionStorage` behind `useSyncExternalStore`, so
reads are consistent between server and first client render (no
hydration-mismatch flash) and writes from `identityApi.login()` in the login
flow immediately propagate to the billing page and `TopNav`.

## The theme boundary

**Rule:** no file in `src/app`, `src/components`, `src/tenant`, or
`src/session` may import a theme package's `tokens.css`. Only
`src/theme/ThemeBoundary.tsx` may.

```
ThemeBoundary.tsx
  imports theme-tenant-alpha/tokens.css   <- the one allowed raw import
  reads brandId from useTenant()
  renders <div data-brand={brandId} className="themeBoundary">{children}</div>
```

**Enforcement:** `apps/player-shell/eslint.config.mjs` adds a
`no-restricted-imports` rule blocking `**/tokens.css` imports everywhere
except `src/theme/ThemeBoundary.tsx`. `pnpm lint` fails if a page tries to
reach around the boundary.

### The theme package only ships color

`themes/theme-tenant-alpha/tokens.css` defines **exactly one kind of thing**:
`--color-*` custom properties, scoped under `[data-brand="tenant-alpha"]`.

```css
[data-brand="tenant-alpha"] {
  --color-primary: #7c3aed;
  --color-background: #120c24;
  /* ...only colors */
}
```

Geometry and typography — `--radius-*`, `--font-family`, `--shadow-brand` —
live exclusively in the shell's own `src/app/globals.css` under `:root`, as
the fallback theme's values. A tenant theme can never change spacing,
border-radius, or fonts; it can only repaint. This is enforced by
construction, not convention: the token file has nothing else to override,
and `BrandButton`/`BrandCard` read every non-color value
(`var(--radius-md, 8px)`, `var(--font-family, inherit)`, …) with a literal
fallback baked in, so they render identically in layout under any brand.

Because of the `[data-brand="..."]` scoping, importing a tenant's CSS file is
inert until `ThemeBoundary` stamps the matching `data-brand` attribute onto a
wrapper element — so all known theme stylesheets can be imported
unconditionally in one place without fighting each other or the shell's own
fallback tokens (`:root` in `globals.css`, always present).

### Why the theme package doesn't use `common`

`BrandButton` and `BrandCard` render plain `<button>`/`<span>`/`<div>` —
they do **not** import `View`/`Text` from `common`. A brand theme package is
meant to be independently deployable (its own repo, in the two-repo variant
of this deliverable) and independently previewable (see Ladle, below); if it
depended on the shell's `common` package it could no longer build or preview
on its own. "No business logic in the theme package" extends to "no
dependency on shell-only infrastructure" — the theme package's only
dependency is `react`.

### Adding a second brand

1. `pnpm init` a new package under `themes/theme-tenant-<name>` with its own
   `tokens.css` (scoped under `[data-brand="tenant-<name>"]`, colors only),
   `theme.config.ts`, and component set (or re-export the existing
   `BrandButton`/`BrandCard` shape if the new brand only needs new colors).
2. Add it to `pnpm-workspace.yaml` (already globs `themes/*`) and as a
   workspace dependency of `apps/player-shell`; add it to
   `transpilePackages` in `next.config.ts`.
3. Add one import line to `ThemeBoundary.tsx`.
4. Add the brand id to `KNOWN_BRANDS` in `src/tenant/resolveTenant.ts`.

No page, no API adapter, no form validation logic changes.

## Component workshop (Ladle)

`themes/theme-tenant-alpha` ships its own Ladle setup
(`.ladle/components.tsx` + `*.stories.tsx` next to each component). Ladle was
chosen over Storybook because the theme package is deliberately
dependency-free (just `react`) — Ladle's Vite-based, near-zero-config setup
previews it with no path aliases, no Next.js runtime, and no `common`
dependency to fake. `pnpm story` (root) or `pnpm story` inside
`themes/theme-tenant-alpha` starts it; `pnpm story:build` produces a static
site.

## What deliberately isn't here

- No design-token codegen/build step for the theme package — `tokens.css` is
  plain CSS, `theme.config.ts` is plain data. Nothing to build.
- No real backend — `identityApi`/`billingApi` are mocks with realistic
  latency and deterministic demo accounts (see README) so the loading /
  error / empty states are reachable without infrastructure.
- No CSS-in-JS or Tailwind — CSS custom properties plus BEM-named CSS Modules
  keep the theme boundary literal (it's a CSS import you can grep for)
  rather than a convention enforced only by code review.
- No Redux/Zustand/Jotai — `TenantContext` and `SessionContext` are plain
  React context; two small pieces of cross-cutting state don't justify a
  dependency.
