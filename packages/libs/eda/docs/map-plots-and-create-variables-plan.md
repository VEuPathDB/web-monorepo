# Map phase 2: Create variables and plots — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Add a Create variables tool and docked, saved, scope-controlled plots to the full-screen map, with derived variables usable as plot overlays.

**Architecture:** Plots are `standalone-map-*` visualisations stored in the analysis (tagged `applicationContext: 'map'`), shown in a new Plots tab of the right drawer. One map-level scope setting (all / viewport / selection, plus a time-window checkbox) selects which existing "little filters" feed every plot. Derived-variable overlays are hand-built categorical `OverlayConfig`s; the marker-variable overlay follows the active marker configuration live.

**Tech Stack:** TypeScript/React, io-ts, react-query, Emotion `css` prop, jest via `yarn workspace @veupathdb/eda test`; type check via `yarn workspace @veupathdb/eda build-npm-modules`.

**Spec:** `packages/libs/eda/docs/map-plots-and-create-variables-design.md` (read it first; background in `map-redesign.md` §8).

## Global Constraints

- New files are `.ts`/`.tsx` only; no `any`, no `@ts-ignore` (repo `CLAUDE.md`).
- Code lives under `packages/libs/eda/src/lib/` (`map/analysis/...`) unless stated.
- Markers stay non-derived: derived variables (DVs) must not be offered as marker variables or in Filter.
- Plot endpoints: `standalone-map-*` only. No `pass` branch unless Task 1 fails and the design doc is updated.
- Saved map plots are tagged `applicationContext: 'map'` (not a marker type).
- Scope is one `appState` setting, never per plot. Every scope includes the analysis's own filters.
- Zero-filling must keep working where a study declares it (test study: Maryland mosquito; day-to-day dev: Coffee Shops).
- Commits end with: `Co-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>`.

## Review Focus

- Selection scope with nothing selected: plots say so and request nothing (no silent viewport fallback). Test in Task 3.
- A DV with a single level, or only the "Everything else" level, as overlay: overlay config still valid. Test in Task 2.
- Marker type changes (or has no usable overlay) while a "marker variable" overlay plot exists: option disabled, plot not broken. Test in Task 2.
- An analysis with old marker-tagged map visualisations: they are ignored by the Plots tab and workspace notice. Test in Task 7.
- A DV deleted from the analysis while a plot overlays it: the plot falls back to no overlay and says so. Test in Task 2.

---

### Task 1: Spike — DV overlay through a standalone-map plot (gates Tasks 5–6)

**Files:**

- Create: `map/analysis/plots/spike.md` (throwaway notes; delete before merging, record the result in the design doc)

- [ ] **Step 1:** On Coffee Shops (local stack, see memory "Local service stack"), create a region DV via the workspace Create variables tab with two or three `GeoShapeSelect` regions.
- [ ] **Step 2:** From the browser console or a scratch script, POST one `standalone-map-xyrelationships` lineplot (and a `timeseries`) request with: `config.overlayConfig = { overlayType: 'categorical', overlayVariable: <DV descriptor>, overlayValues: <labels from DV metadata vocabulary> }` and `derivedVariables: [<spec>]`.
- [ ] **Step 3:** Record in `spike.md`: HTTP status, whether the response has one series per region, and how "Everything else"/unassigned records appear. Also send the same request with the marker variable as overlay (regression check).
- [ ] **Step 4:** If it fails because `OverlaySpecification` cannot resolve the DV type, stop. Decide with the user between a small `service-eda` change and the `pass` fallback, and update the design doc before Tasks 5–6. Otherwise, update the design doc's Spike section with "passed" and the findings.
- [ ] **Step 5: Commit** the design-doc update.

### Task 2: Overlay helpers

**Files:**

- Create: `map/analysis/plots/plotOverlay.ts`, `map/analysis/plots/plotOverlay.test.ts`

**Interfaces:**

- Produces:
  - `export type PlotOverlaySource = { kind: 'none' } | { kind: 'marker' } | { kind: 'derived'; variable: VariableDescriptor }` (stored in the saved visualisation's `configuration` as `overlaySource`).
  - `export function derivedVariableOverlayConfig(variable: VariableDescriptor, vocabulary: string[]): OverlayConfig` — `{ overlayType: 'categorical', overlayVariable: variable, overlayValues: vocabulary }`.
  - `export function resolveOverlay(source: PlotOverlaySource, markerOverlayConfig: OverlayConfig | undefined, derived: Array<{ descriptor: VariableDescriptor; vocabulary: string[] }>): { overlayConfig: OverlayConfig | undefined; note?: string }` — `none` → undefined; `marker` → the live marker config (undefined plus a note if unavailable); `derived` → built config, or undefined plus a note ("variable no longer exists") when the DV is absent.
  - `export function isDerivedVariable(variable: Variable): boolean` — true when `parentId === DERIVED_VARIABLES_CATEGORY_ID` (`core/derivedVariables/metadata.ts`).
- Imports `OverlayConfig` from `../../../core`.

- [ ] **Step 1: Write failing tests** in `plotOverlay.test.ts`: `derivedVariableOverlayConfig` for `['East','West']` returns the categorical config with those `overlayValues`; for `['Everything else']` still returns a valid one-value config; `resolveOverlay({kind:'marker'}, undefined, [])` returns `{ overlayConfig: undefined, note: expect.any(String) }`; `resolveOverlay({kind:'derived', variable}, …, [])` (DV deleted) returns undefined plus a note; `none` returns `{ overlayConfig: undefined }` with no note.
- [ ] **Step 2: Run** `yarn workspace @veupathdb/eda test plotOverlay` — Expected: FAIL (module missing).
- [ ] **Step 3: Implement** the functions above in `plotOverlay.ts` (pure, no React).
- [ ] **Step 4: Run** the same command — Expected: PASS.
- [ ] **Step 5: Commit** `feat(map): overlay helpers for map plots`.

### Task 3: Plot scope state and filters

**As built:** `plotScope.ts` (codec, default, `plotScopeParts`, `isSelectionScopeEmpty`; unit tested) and `plotScopeFilters.ts` (`plotScopeFilterFuncs`, maps parts to the little-filter functions; not unit tested, because importing `mapTypes/shared` pulls in wdk-client, which jest cannot resolve).

**Files:**

- Modify: `map/analysis/appState.ts` (add optional `plotScope` to `AppState`'s `t.partial`)
- Create: `map/analysis/plots/plotScope.ts`, `map/analysis/plots/plotScope.test.ts`
- Modify: `map/analysis/appState.test.ts`

**Interfaces:**

- Produces:

  - `export const PlotScope = t.type({ extent: t.keyof({ all: null, viewport: null, selection: null }), includeTimeWindow: t.boolean })`; `export type PlotScope = t.TypeOf<typeof PlotScope>`; `export const DEFAULT_PLOT_SCOPE: PlotScope = { extent: 'all', includeTimeWindow: true }`.
  - `export function plotScopeFilterFuncs(scope: PlotScope): LittleFilterFunc[]` — `[]` for `all` with the time window off; `timeSliderLittleFilter` added when `includeTimeWindow`; `viewportLittleFilters` for `viewport`; `selectionLittleFilter` for `selection` (all from `mapTypes/shared`). Returned arrays must be stable per scope value (memoise on the scope's fields) because `useLittleFilters` requires stable funcs.
  - `export function isSelectionScopeEmpty(scope: PlotScope, appState: Pick<AppState, 'selection'>): boolean` — true when extent is `selection` and the selection has no prefixes. Plots must not request data in that case.

- [ ] **Step 1: Write failing tests:** `plotScopeFilterFuncs` returns the expected function sets for each of the 6 combinations (compare by identity against the imported little-filter functions); `isSelectionScopeEmpty` true/false cases; `appState.test.ts`: a pre-existing saved state without `plotScope` still decodes.
- [ ] **Step 2: Run** `yarn workspace @veupathdb/eda test plotScope appState` — Expected: FAIL.
- [ ] **Step 3: Implement** `plotScope.ts` and the optional `plotScope` field.
- [ ] **Step 4: Run** the same — Expected: PASS.
- [ ] **Step 5: Commit** `feat(map): plot scope state`.

### Task 4: Create variables tool and signpost

**Files:**

- Modify: `map/analysis/MapAnalysis.tsx` (`SheetId`, `railItems`, `sheetTitles`, `renderSheetContents`, `workspace/CreateVariables/index.tsx` `usedIn` prop), `map/analysis/selection/SelectionPanel.tsx`
- Create: `map/analysis/selection/CreateVariablesPrompt.tsx`, `map/analysis/selection/CreateVariablesPrompt.test.tsx`

**Interfaces:**

- Produces: `export function CreateVariablesPrompt(props: { onOpen: () => void }): JSX.Element`; `SelectionPanel` gains prop `onOpenCreateVariables: () => void`, rendering the prompt only when `hasSelection` is true.
- Consumes: `CreateVariables` from `workspace/CreateVariables` (`{ analysisState: AnalysisState }`), `DerivedVariablesProvider` from `core/derivedVariables/DerivedVariablesProvider` (`{ analysis: NewAnalysis; children }`).

- [ ] **Step 1: Write failing test** for `CreateVariablesPrompt`: renders the text "Want several map regions as colours on plots?" and a button "Create a variable"; clicking it calls `onOpen` once.
- [ ] **Step 2: Run** `yarn workspace @veupathdb/eda test CreateVariablesPrompt` — Expected: FAIL.
- [ ] **Step 3: Implement** the prompt; add `'create-variables'` to `SheetId` (rail label "Create variables", title "Create variables", placed after `filter`), render `<CreateVariables analysisState={analysisState} />` in `renderSheetContents`, and pass `onOpenCreateVariables={() => setActiveSheet('create-variables')}` to `SelectionPanel`.
- [x] **Step 4 (changed):** Do NOT mount `DerivedVariablesProvider` over the whole map: it adds derived variables to the study tree, so the Filter sheet and marker pickers would list them. Mount it around the Plots panel only (Task 6). `CreateVariables` needs no provider; it gained an optional `usedIn` prop (the map passes "Plots").
- [ ] **Step 5: Run** the test — Expected: PASS. Run `yarn workspace @veupathdb/eda build-npm-modules` — Expected: no new type errors.
- [ ] **Step 6: Verify in the browser** on Coffee Shops: tool-rail item opens the sheet; selecting markers shows the prompt; DVs are not listed in the marker variable picker. Commit `feat(map): Create variables tool and selection signpost`.

### Task 5: Map plot plugins and request builders (after Task 1 passes)

**Files:**

- Create: `map/analysis/plots/mapPlotPlugins.tsx`, `map/analysis/plots/requests/*.ts`
- Restore from git: take `hooks/plugins/{lineplot,scatterplot,barplot,histogram,boxplot}.ts` and the `useStandaloneVizPlugins` body from commit `562a5a1` (`git show 562a5a1:packages/libs/eda/src/lib/map/analysis/hooks/...`) and adapt as below.

**Interfaces:**

- Produces: `export function useMapPlotPlugins(props: { overlayConfig: OverlayConfig | undefined; scopeSubtitle: string }): Record<string, ComputationPlugin>` — same plugin set as the old `useStandaloneVizPlugins`, but (a) the overlay comes from the `overlayConfig` argument (already resolved by `resolveOverlay`), (b) `getPlotSubtitle` returns `scopeSubtitle`, (c) no selectedMarkers prop, (d) request builders send `overlayConfig` only when it is defined (not gated on `vizConfig.overlayVariable`).
- Consumes: `useLittleFilters` filters are passed in by the caller via the visualisation container's `filters`.

- [ ] **Step 1: Write failing test** for each restored request builder (`lineplotRequest` first): with `overlayConfig` undefined the request has no `overlayConfig` key; with one defined it appears in `config`. Run `yarn workspace @veupathdb/eda test requests` — Expected: FAIL.
- [ ] **Step 2: Implement** the builders and `useMapPlotPlugins` (the old code is the reference; delete the marker-selection subtitle logic).
- [ ] **Step 3: Run** the tests — Expected: PASS; run `build-npm-modules` — Expected: clean.
- [ ] **Step 4: Commit** `feat(map): standalone-map plot plugins without marker coupling`.

### Task 6: Plots tab, scope control, overlay picker

**Files:**

- Create: `map/analysis/plots/PlotsPanel.tsx`, `PlotScopeControl.tsx`, `PlotScopeControl.test.tsx`, `OverlayPicker.tsx`
- Modify: `map/analysis/MapAnalysis.tsx` (right drawer: tabs Selection | Plots; replace `isSelectionPanelOpen` with `rightPanel: 'selection' | 'plots' | undefined` local state; add a "Plots" toggle beside the Selection toggle), `map/analysis/useAppState.ts` if the setter needs exposing

**Interfaces:**

- Produces:
  - `PlotScopeControl(props: { scope: PlotScope; onChange: (scope: PlotScope) => void; selectionCount: number })` — radio group All | Viewport | Selection (Selection disabled-looking hint "Nothing selected" when `selectionCount === 0`), plus checkbox "Include time window".
  - `PlotsPanel(props: { analysisState: AnalysisState; apps: ComputationAppOverview[]; filters: Filter[]; scope: PlotScope; onScopeChange: (s: PlotScope) => void; markerOverlayConfig: OverlayConfig | undefined; derivedOverlays: Array<{ descriptor: VariableDescriptor; vocabulary: string[] }>; ... })` listing the analysis's visualisations in computations whose `descriptor.type` starts with `standalone-map` and whose `applicationContext === 'map'`, each collapsible with add (reusing `StartPage` with `applicationContext="map"` as the old `MapVizManagement` did) and remove controls; a widen toggle (460px ↔ ~720px).
  - `OverlayPicker(props: { value: PlotOverlaySource; onChange: (v: PlotOverlaySource) => void; derivedOverlays: …; markerOverlayAvailable: boolean })` — none / marker variable (disabled with a tooltip when `!markerOverlayAvailable`) / each DV.
- `PlotsPanel` mounts `DerivedVariablesProvider` (`{ analysis: NewAnalysis; children }`) around its contents, so derived variables are visible to the plots (pickers, requests) and nowhere else in the map; it shows a loading state until the provider's first metadata fetch settles.
- Consumes: `plotScopeFilterFuncs`, `isSelectionScopeEmpty` (Task 3), `resolveOverlay` (Task 2), `useMapPlotPlugins` (Task 5), `useLittleFilters` for the scope's filters.

- [ ] **Step 1: Write failing tests** for `PlotScopeControl`: changing the radio calls `onChange` with the new `extent` and the unchanged `includeTimeWindow`; toggling the checkbox flips only `includeTimeWindow`; with `selectionCount` 0 the Selection radio shows the "Nothing selected" hint.
- [ ] **Step 2: Run** `yarn workspace @veupathdb/eda test PlotScopeControl` — Expected: FAIL.
- [ ] **Step 3: Implement** the three components; in `PlotsPanel`, when `isSelectionScopeEmpty`, render "Nothing is selected on the map. Select markers, or change the scope." instead of the plots (no requests). Each plot's subtitle states the scope (e.g. "for all data in the current subset", "for the visible map area", "for the N selected locations"; add " and the time window" when included).
- [ ] **Step 4:** Wire into `MapAnalysis`: store scope via `appState.plotScope ?? DEFAULT_PLOT_SCOPE`; derive `markerOverlayConfig` from the active marker plugin's existing overlay-config query (`useDistributionOverlayConfig` results used by each marker type; expose it upward, e.g. via a new optional `onOverlayConfig` callback on the plugin's layer props, since plots must follow it live); derive `derivedOverlays` from the DV metadata the provider already fetched.
- [ ] **Step 5: Run** the tests — Expected: PASS; `build-npm-modules` clean.
- [ ] **Step 6: Verify in the browser** on Coffee Shops: add a lineplot; scope radio changes the request filters (inspect the network request); a region DV colours the plot; changing the marker variable recolours a marker-overlay plot; reload restores plots and scope. Then run a Maryland check for zero-filled barplot counts if the local stack allows. Commit `feat(map): Plots tab with shared scope and overlay picker`.

### Task 7: Workspace notice

**Files:**

- Create: `workspace/mapPlotCount.ts`, `workspace/mapPlotCount.test.ts`, `workspace/MapPlotsNotice.tsx`
- Modify: the Visualize tab's route component under `workspace/AnalysisPanel.tsx` (render the notice above the visualisations when `mapLink` is defined)

**Interfaces:**

- Produces: `export function countMapPlots(computations: Computation[]): number` — counts visualisations in computations whose `descriptor.type` starts with `standalone-map` and whose `descriptor.applicationContext === 'map'`; `MapPlotsNotice(props: { count: number; mapLink: string })` rendering nothing when `count === 0`, else small print: "The map has {count} plot(s) for this analysis. They can only be shown on the map. Open the map." with "Open the map" linking to `mapLink`.

- [ ] **Step 1: Write failing tests:** `countMapPlots` ignores `pass` computations, ignores standalone-map visualisations tagged with a marker type (old plots), and counts tagged ones across several computations; notice renders nothing for 0 and uses singular/plural correctly for 1 and 2.
- [ ] **Step 2: Run** `yarn workspace @veupathdb/eda test mapPlotCount MapPlotsNotice` — Expected: FAIL.
- [ ] **Step 3: Implement**; reuse the existing `mapLink` in `AnalysisPanel.tsx`.
- [ ] **Step 4: Run** the tests — Expected: PASS. Check in the browser that an analysis containing `standalone-map-*` computations still lists, renames and deletes normally in the workspace. Commit `feat(workspace): notice for map-only plots`.

### Task 8: Documentation and final checks

**Files:**

- Modify: `docs/map-redesign.md` (§8 status: link to the design and plan; mark Create variables and plots as built), `docs/map-plots-and-create-variables-design.md` (Spike result, remove resolved open items)

- [ ] **Step 1:** Update the docs as above; delete `plots/spike.md`.
- [ ] **Step 2: Run** `yarn workspace @veupathdb/eda test` and `yarn workspace @veupathdb/eda build-npm-modules` — Expected: all pass, no new diagnostics beyond the known `@veupathdb/coreui` module warnings.
- [ ] **Step 3: Commit** `docs: map phase 2 status`.
