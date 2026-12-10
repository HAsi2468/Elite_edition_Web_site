# Frontend MVVM Architecture Standard (`elite_edition_website`)

## 1. Scope
* **Frontend (`elite_edition_website`)** uses **React MVVM (Model–View–ViewModel)**.
* **Backend (`EliteEditionMongo`)** remains **Layered MVC + Services** (`routes → middlewares/validations → controllers → services → db/models`), which is already appropriate for an Express API server.

---

## 2. Layer Responsibilities & Folder Structure

```text
src/
├── models/             # MODEL: Pure data normalization, calculations, validators, report builders (0 React imports)
├── services/           # DATA / API REPOSITORIES: HTTP, Socket, storage, browser export helpers
├── viewmodels/         # VIEWMODEL: Custom hooks (`use<Feature>ViewModel`) owning state, effects, derived state & actions
├── views/<feature>/    # VIEW (Sub-views): Presentational JSX components consuming `state`, `computed`, `actions`
└── components/         # ENTRYPOINTS & SHARED UI: Thin route/lazy wrappers re-exporting/connecting View + ViewModel
```

### Strict Rules per Layer
1. **Model (`src/models/*.model.js`)**
   * Zero `react`, `react-dom`, DOM, or CSS imports.
   * Contains pure deterministic functions: parsing, normalization, filtering, math/tax/meter calculations, sorting, validation, export data shaping.
   * Every new Model MUST have Vitest unit tests under `src/tests/`.
2. **ViewModel (`src/viewmodels/use*.js`)**
   * Custom React hook returning a structured contract: `{ state, computed, actions }`.
   * Owns `useState`, `useMemo`, `useEffect`, `useCallback`, React Query hooks (`useQuery`/`useMutation`), Socket listeners, and calls to `src/services/api` and `src/models/*`.
   * Contains zero JSX markup.
3. **View (`src/views/<feature>/*.jsx` & `src/components/<Entry>.jsx`)**
   * Pure UI rendering and accessibility/responsive layout (`responsive-form-grid`, `glass-scroll-track`, etc.).
   * Keep existing `src/components/<Module>.jsx` file paths working as thin View entrypoints connected to their ViewModel so lazy-loaded routes and parent callers never break.
   * Split large screens into focused sub-views (`Header`, `KpiTrack`, `SummaryTab`, `RegisterTable`, `FormModal`). Avoid raw `axios`/`api.*` calls inside JSX files.

---

## 3. Incremental Migration Roadmap (Priority Order)
Migrate incrementally without big-bang rewrites:

1. **Pilot Complete (Reference Implementation):**
   * `GstCreditAnalysisPanel` (`2,352` lines refactored into `gstAnalysis.model.js`, `useGstAnalysisViewModel.js`, `src/views/gst/*`, and thin `GstCreditAnalysisPanel.jsx` entrypoint).
2. **High-Traffic Production Screens (Next Wave):**
   * `JobPrintingLog.jsx` (~5.6k lines) → `printingLog.model.js` + `usePrintingLogViewModel.js` + `src/views/printing/`
   * `FusingDepartment.jsx` (~5.2k lines) → `fusing.model.js` + `useFusingViewModel.js` + `src/views/fusing/`
   * `JobCardPanel.jsx` (~5.8k lines) → `jobCard.model.js` + `useJobCardViewModel.js` + `src/views/jobcards/`
   * `ScanAndPackScreen.jsx` (~5.6k lines)
3. **Monolith Decompositions (`>6,000` lines):**
   * `CommunicationPanel.jsx` (~14.8k lines)
   * `EliteBillingDepartment.jsx` (~11.6k lines)
   * `YamunajiRfdPanel.jsx` (~10.1k lines)
   * `FabricInventoryPanel.jsx` (~8.3k lines)
   * `DesignerScreen.jsx` (~6.8k lines)
   * `TaskManagerPanel.jsx` (~6.8k lines)
   * `InventoryGrid.jsx` (~6.1k lines)
