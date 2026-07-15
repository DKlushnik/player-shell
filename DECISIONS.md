# Decisions

Short log of the choices that shape this repo, and what they trade off
against. Ordered roughly as they came up while building.

## Monorepo with pnpm workspaces, three packages

`apps/player-shell`, `themes/theme-tenant-alpha`, and `common` are three
separate workspace packages, not folders of convenience. pnpm's strict,
non-hoisted `node_modules` means each package only sees what it explicitly
depends on — so if the theme package or `common` accidentally started
depending on shell-only infrastructure, `pnpm build`/`tsc` would fail loudly
instead of silently working because everything happened to be hoisted to a
shared `node_modules`. That strictness is doing real work here: see "Why the
theme package doesn't use `common`" in ARCHITECTURE.md.

## `common` is a package, not a shell-internal folder

`View`/`Text` started as ad hoc shell components and were promoted to their
own workspace package (`common/`, published as `@player-shell/common`,
consumed via a `@common/*` path alias) once more than one place needed them.
Making it a real package — with its own `package.json` and `react`
dependency — rather than `apps/player-shell/src/components/common/` was
worth the extra file because it's the only way pnpm's isolation (above) can
actually catch it being imported somewhere it shouldn't be (i.e., from the
theme package).

## Container/hook split for every page

Every page ships as `X.tsx` (JSX only) + `useX.ts` (all state, effects,
mutations, handlers). This was chosen over colocating logic in the component
because it makes the two things reviewable separately (a JSX diff vs. a
logic diff look different and often *are* different concerns), and it makes
the logic testable with `renderHook` without touching the DOM — see the
`useLoginPage`/`useBillingPage` test suites, which never render a single
`<div>`. The cost is one extra file per page; for a shell this size that's a
good trade.

## A generic `useField` + code-based validators, not a form library

Forms here are small (2–3 fields), so a schema library (Zod + a resolver) or
a full form library (React Hook Form) would be more machinery than the
problem needs. `useField<T>()` is ~40 lines and gives every field the same
shape (`value`, `touched`, `issue`, `setValue`, `validate`, `reset`);
validators are plain functions returning an error **code**, never a message,
so the same `required`/`email`/`minLength` rules work under any locale — the
`Input` component maps `field.issue.code` to text via i18next. If the number
of fields/forms grows meaningfully, revisit — this is the "practical for
today's scope" choice, not a permanent architectural bet.

## `Input` owns rendering, not the page

The alternative — each page rendering its own `<label>`/`<input>`/error
markup — was rejected because it's exactly the kind of duplication that
rots: three copies of "how do we show a field error" drifting apart. `Input`
takes a `Field` and renders everything (label, control, ARIA attributes,
localized error); a page's job is only to declare the field and read
`field.value` on submit.

## Subscription plans (radio) instead of a free-form billing amount

The billing "make a payment" form offers three fixed plans (Basic/Pro/
Premium, `SUBSCRIPTION_PLANS` in `useBillingPage.ts`) via radio inputs bound
to one shared `useField`, rather than a free-text amount input. A fixed set
of prices is both more realistic for a subscription product and removes an
entire class of input validation (parsing, min/max, currency formatting of
arbitrary user text) — the `isNumber`/`min`/`max` validators that existed for
the free-form version were deleted once they had no caller.

`BillingSummary.currentPlanAmount` (`null` if the account has no active
plan) drives which tiers are selectable: a plan is disabled once its price is
at or below the current plan's, so the form can only ever upgrade, never
re-buy or downgrade. When the current tier changes (on login, or right after
a successful payment), an effect bumps the radio selection off of whatever
just became disabled and onto the next enabled tier — including the "already
at the top plan" case, where no tier is left and Pay simply stays disabled.
`isPayDisabled`/`handlePay` re-check `isPlanDisabled` independently of the
radio's own `disabled` attribute, so the same-plan purchase can't be
triggered by driving the form directly (devtools, a stale ref) either.

## Server state on TanStack React Query, mutation updates the cache directly

The billing summary and the login/payment calls run through React Query
rather than hand-rolled `useState` + `useEffect` fetch code — that buys
loading/error/empty states as first-class query status and no
"setState-in-effect" bookkeeping. `useSubmitPayment`'s `onSuccess` calls
`queryClient.setQueryData` to append the new invoice, bump the balance, and
set `currentPlanAmount` to the amount just paid — instead of
`invalidateQueries` (which would just refetch the mock and silently drop the
payment, since the mock has no server-side persistence between calls). All
three fields have to move together in the same `setQueryData` call: updating
the balance/invoices but forgetting `currentPlanAmount` was a real bug here —
the newly purchased plan stayed selectable and payable a second time until
that field was included too. This is the one place server-state handling has
to know something about the domain (what a successful payment does to a
summary); everywhere else, the query/mutation is a thin wrapper over the
adapter.

## Theme package: colors only, geometry lives in the shell

`tokens.css` defines exclusively `--color-*` custom properties. Radius,
font-family, and shadow are shell fallback tokens (`:root` in
`globals.css`) that a tenant theme has no custom property to override. This
was tightened from an earlier version that also let themes set radius/font —
in practice that meant a brand package could subtly break layout (a huge
`--radius-lg` breaking a card's proportions), which contradicts "no business
logic / no layout opinions in the theme package." A theme now can only ever
repaint, never reflow.

## Theme boundary enforced by ESLint, not just folder convention

`no-restricted-imports` in `eslint.config.mjs` blocks `tokens.css` imports
outside `ThemeBoundary.tsx`. A comment or README section saying "don't
import tokens directly" would be forgotten under deadline pressure; a
failing `pnpm lint` won't be.

## BEM-named, colocated CSS Modules — no shared page stylesheet

Every component/page with non-trivial styling gets its own
`ComponentName.module.css`, classes named `block`, `block__element`,
`block--modifier` (double underscore/dash only — no single `-`/`_`, which
BEM reserves for multi-word names). `globals.css` is intentionally small:
reset, `:root` fallback tokens, and a handful of true cross-page utility
classes (`container`, `stack`, `formActions`, `alert`/`alert--error`,
`badge`). This makes "what styles apply to this component" a single-file
question instead of a global-stylesheet grep, and BEM's flat specificity
means colocated modules never need to fight each other.

## Mock API adapters keyed to fixed demo accounts, not random failures

`billingApi`/`identityApi` mocks return deterministic results based on which
demo email logged in (`demo@`, `empty@`, `error@`) rather than a random
chance of failure. Reviewers need to *reliably* see the error and empty
states, not hope for a bad dice roll.

## Session storage via `useSyncExternalStore`, not `useEffect` + `useState`

`SessionContext` (and `TenantContext`'s persisted tenant) read
`sessionStorage` through `useSyncExternalStore` instead of the more obvious
`useState(null)` + `useEffect(() => setState(read()))`. The effect version
renders once as "empty" and then flips a tick later — a visible flash, and
exactly the "sync with an external store" case `useSyncExternalStore` exists
for.

## Ladle instead of Storybook

The assignment allows "Storybook or similar." Ladle was chosen because it's
Vite-native with near-zero config, and — more importantly — it previews the
theme package **without pulling in the shell's Next.js runtime, path
aliases, or `common` package**, which keeps the "theme package has no
shell-only dependencies" invariant honestly testable rather than just
asserted. Stories exist for `BrandButton` and `BrandCard`, matching the
assignment's own example.

## `suppressHydrationWarning` on `<html>`/`<body>`

A browser extension (e.g. a grammar checker) injects attributes like
`data-lt-installed` onto `<html>` before React hydrates, which React reports
as a hydration mismatch even though nothing is actually wrong — the
extension-added attribute isn't part of the server-rendered HTML and isn't
something the app can or should account for. `suppressHydrationWarning` is
React's documented fix for exactly this case; it only silences the
warning for attribute differences on the node it's set on; it does not
disable hydration-mismatch detection anywhere else in the tree, so a real
mismatch elsewhere in the app still surfaces.

## No global state library

`TenantContext`, `SessionContext`, and the React Query cache cover every
piece of cross-cutting state this shell has. Redux/Zustand/Jotai would add a
dependency for a problem three `useSyncExternalStore`-backed contexts and a
query cache already solve.
