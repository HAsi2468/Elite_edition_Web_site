# Elite Edition ERP — Frontend Architecture (`elite_edition_website`)

This document describes the modular architecture, conventions, environment model, state management, and API boundaries of the React/Vite ERP web client (`elite_edition_website`, v3.0.0).

---

## 1. Folder Structure

| Directory | Responsibility | Naming Convention |
| --- | --- | --- |
| `src/config/` | Environment variables (`env.js`), company workspaces (`companiesConfig.js`), and screen registries (`screensConfig.js`). | `*Config.js` / `env.js` |
| `src/api/` | Transport engine (`client.js`), normalized HTTP error types/extractors (`errors.js`), barrel (`index.js`), and domain API modules (`modules/*.api.js`). | `<domain>.api.js` |
| `src/services/` | Compatibility barrel (`api.js` re-exporting `../api`) and auxiliary client utilities (`httpClient.ts`). | `camelCase.js` / `.ts` |
| `src/state/` | Global React Context (`AppStateContext.jsx`), TanStack Query key factory (`queryKeys.js`), shared hooks (`hooks/useErpQueries.js`), barrel (`index.js`). | `PascalCaseContext.jsx`, `use*.js` |
| `src/hooks/` | Reusable UI & ViewModel hooks (`useInventoryMutations.js`, `useFileUpload.js`, `useUpdateJobCardStatus.js`, `index.js`). | `use<Feature>.js` |
| `src/components/` | UI components organized by domain (`common/`, `layout/`, `filters/`, `modals/`, `navigation/`, `pdf/`, `print/`, `qa/`, `reports/`). | `PascalCase.jsx` |
| `src/viewmodels/` & `src/views/` | MVVM hooks and declarative view modules (`useGstAnalysisViewModel.js`, `views/gst/*`). | `use<Name>ViewModel.js` |
| `src/styles/` | Design tokens (`tokens.css`), shared theme stylesheets, and extracted inline style sheets (`appInlineStyles.js`). | `camelCase.css` / `.js` |
| `src/utils/` | Pure domain helpers (`appRouting.js`, `imageUrlHelper.js`, `erpDeepLink.js`, `textileCalculation.js`, etc.). | `camelCase.js` / `.ts` |
| `src/tests/` | Vitest unit & component tests. Component/DOM suites include `// @vitest-environment jsdom`. | `*.spec.{js,jsx,ts,tsx}` |

---

## 2. Environment Convention

All client-exposed runtime variables MUST use `VITE_` in `SCREAMING_SNAKE_CASE` and be read exclusively through [`src/config/env.js`](src/config/env.js):

- `VITE_API_BASE_URL` — API base path (default `/v1`)
- `VITE_APP_URL` — Canonical public HTTPS URL (`https://erp.eliteedition.in`)
- `VITE_APP_DOMAIN` — Canonical public domain (`erp.eliteedition.in`)
- `VITE_R2_PUBLIC_URL` — Cloudflare R2 CDN public base URL
- `VITE_LEGACY_HOSTS` — CSV list of legacy hosts rewritten cleanly to relative paths by `convertMediaUrl()`

See [`.env.example`](.env.example) for the complete template. Never hardcode production domains or legacy IPs directly inside React components.

---

## 3. Modular API Layer & Unified Error Handling

- **Transport & Token Lifecycle:** [`src/api/client.js`](src/api/client.js) manages axios instances, `withCredentials` cookie auth, request retries, and in-flight GET request deduplication.
- **Domain Modules (`src/api/modules/*.api.js`):**
  - `auth.api.js` — login, OTP, PIN auth, session checks
  - `inventory.api.js` — SKUs, stock batches, inward/outward, Myntra/Unicommerce sync
  - `reports.api.js` — dashboards, scorecards, analytics exports
  - `jobCards.api.js` — job cards, printing logs, fusing, complaints, QR tracking
  - `designs.api.js` — design catalog, designer tasks, image approvals
  - `fabric.api.js` — gray lots, mill challans, RFD fabric ledger, raw materials
  - `billing.api.js` — sales invoices, purchases, debit notes, balance sheet, GSTR-1/3B
  - `logistics.api.js` — job challans, stitching challans, scan-and-pack
  - `workspaceAdmin.api.js` — users, printConfig, chat/bots, notifications, maintenance locks
- **Normalized Errors ([`src/api/errors.js`](src/api/errors.js)):**
  - `ApiClientError` — structured error carrying `statusCode`, `code`, `fields`, `requestId`, and `isTransient`.
  - `parseApiErrorResponse(err)` / `extractErrorMessage(err, fallback)` — handles backend `{ error, message, code, fields, requestId }` JSON uniformly across hooks and views.

---

## 4. State Management & Routing

- **Provider Tree:** [`src/main.jsx`](src/main.jsx) wraps `<App />` in `<QueryClientProvider client={queryClient}>` (`src/lib/queryClient.ts` using `shouldRetryQuery`) and `<AppStateProvider>` (`src/state/AppStateContext.jsx`).
- **Cache Key Factory:** [`src/state/queryKeys.js`](src/state/queryKeys.js) defines hierarchical React Query keys (`erpKeys`) across all 11 ERP domains so mutations invalidate exact slices consistently.
- **Hash Routing & Auth Gates:**
  - [`src/utils/appRouting.js`](src/utils/appRouting.js) isolates `ROUTE_ALIASES`, `ALL_KNOWN_ERP_TABS`, `getDepartmentForTab`, `parseHashRoute`, `resolveActiveRoute`, and `getCanonicalHashForTab`.
  - [`src/components/layout/AuthGateShell.jsx`](src/components/layout/AuthGateShell.jsx) isolates maintenance locks, staff/client logins, and external portals from the main ERP workspace in [`src/App.jsx`](src/App.jsx).

---

## 5. Verification Commands

```bash
# Unit & component tests (Vitest)
npx vitest run src/tests/appRouting.spec.js src/tests/stateManagement.spec.jsx src/tests/clientCrashShield.spec.tsx src/tests/gstAnalysisModel.spec.js

# React hooks & undefined-reference static audit
node scripts/check-react-integrity.mjs

# Production Vite build (emits dist/ + pre-compressed .br/.gz bundles)
npm run build
```
