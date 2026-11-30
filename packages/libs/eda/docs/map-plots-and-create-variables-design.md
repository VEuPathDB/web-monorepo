# Map phase 2: Create variables and plots

Status: design, agreed in conversation; not yet planned or built. Builds on
`map-redesign.md` §8 and `derived-variables-design.md`. Code paths are under
`packages/libs/eda/src/lib/` unless stated otherwise.

## Intent

Users of the full-screen map want to see how a measure on the map (e.g. percent
mortality) behaves over time or across groups, split by regions they draw. The
regions become a categorical derived variable ("East", "West"), which colours
or overlays a plot. Plots return to the map in a docked, dashboard-like form,
and derived variables can be created without leaving the map.

## Goals

1. A **Create variables** tool-rail item in the map, a sibling of **Filter**,
   reusing the regular workspace's `workspace/CreateVariables` content
   (including the multi-region geo variable).
2. A **Plots** tab in the right-hand drawer, beside **Selection**: a vertical
   stack of plots, saved with the analysis.
3. A derived variable (DV) can be the **overlay** of a plot. The marker
   variable can also be the overlay, with today's colouring (top 7 + "Other").
4. Plots no longer belong to a marker type or marker style.
5. One map-level control sets the **scope** of all plots.
6. The special zero-filling/weighting of study-dependent vocabularies
   (Maryland mosquito data is the test study) keeps working.

## Non-goals

- DVs as marker variables. Markers stay non-derived: their overlay setup
  depends on the subsetting service's `distribution` endpoint
  (`utils/defaultOverlayConfig.ts`, `utils/categoricalValues.ts`, the pie/bar
  configuration menus), which cannot see DVs.
- DVs in subsetting (filters, counts, Browse and Subset distributions) or in
  downloads. Downloads may come later.
- Carrying a just-drawn lasso (the main map's transient marker selection) into
  Create variables. Users who want regions go straight to Create variables.
- Merging `LassoSelect` and `GeoShapeSelect`. They stay separate (comments in
  both files say why).
- Changing derived-variable storage. Definitions travel inline: every data
  request carries full `DerivedVariableSpec`s, held in
  `analysis.descriptor.derivedVariables`, not stored by id.

## Anti-goals

- Plots whose data silently differs from what the user believes they asked
  for. The scope in force must always be visible.
- Two code paths (`pass` and `standalone-map-*`) for map plots, spread across
  components. A branch, if one proves necessary, is confined to one adapter.

## Constraints and facts the design rests on

- Map plots use the `standalone-map-*` endpoints (decision below). Those
  plugins take an `OverlayConfig` (`overlayType`, `overlayValues`,
  `overlayVariable`), not a plain `overlayVariable`. The old client sent the
  marker's `overlayConfig` and used the visualisation's own overlay as an
  on/off switch (see `git show 562a5a1:.../hooks/plugins/lineplot.ts`).
- Scope is expressed purely as request `filters`; no endpoint takes a viewport
  or selection. The "little filters" in `map/analysis/mapTypes/shared.tsx` and
  `littleFilters.ts` already produce them: `timeSliderLittleFilter`,
  `viewportLittleFilters`, `selectionLittleFilter`.
- `withDerivedVariableSpecs` (`core/derivedVariables/dataClient.ts`) wraps
  `getVisualizationData`; `getStandaloneMapMarkers` also goes through it, so
  the wrapper covers map requests. `StandaloneMapMarkersRequestParams` lacks a
  `derivedVariables` field (typing gap only).
- `DerivedVariablesProvider` is mounted only in `ComputationInstance` (the
  workspace), not in `MapAnalysis`. The map needs it for DV metadata in
  variable pickers.
- The server's `AbstractPlugin` merges DV specs into the reference metadata for
  all plugins. Whether the standalone-map `OverlaySpecification` accepts a DV
  as its overlay variable is **unverified** (see Spike).
- Back-end note: Floating (`standalone-map-*`) plugins whose output entity has
  study-dependent vocabulary variables used to return 500 for uploaded (VDI)
  studies, through app-db pool exhaustion. The fix (service-eda PR #171) is
  squash-merged into the service-eda branch the local dev server runs, and the
  local pool limit is raised from 5 to 20. This is expected to avoid the 500s
  in testing, but is not yet confirmed against a VDI study with this plugin
  family. Curated studies were never affected.
- Development uses the Coffee Shops dataset (the local back end is slow over a
  transatlantic database connection). Maryland is for zero-filling checks.

## Approaches considered

For the plot endpoint family:

1. **`pass` for everything.** DVs already work through it (`useGroupCounts`
   calls `getBarplot('pass', …)`), plain `overlayVariable`, and saved plots
   would also show in the workspace. Rejected: no zero-filling or weighting
   (`pass` barplots of species count sample rows, not specimens), which the
   team wants kept.
2. **`standalone-map-*` for everything (chosen).** Zero-filling where a study
   declares it, marker-matched colouring, one code path. Costs: a helper to
   build a categorical `OverlayConfig` from a DV's metadata vocabulary; saved
   plots do not render in the workspace's Visualize tab; the VDI bug above;
   unverified DV support (Spike).
3. **Both, chosen per plot or study.** Rejected for now as more code and
   branching; revisit only if the Spike fails.

For the plots' placement: a docked **Plots tab** in the right drawer (chosen),
stacked vertically; versus floating panels (the lost, old design) or a sheet
over the map (hides the map the plots refer to).

## Spike (first step; gates the rest)

On Coffee Shops, send one `standalone-map-xyrelationships` lineplot (or
timeseries) request with:

- a DV region variable (two or three regions drawn with `GeoShapeSelect`, via
  Create variables in the regular workspace) as the overlay, expressed as a
  hand-built categorical `OverlayConfig` whose values come from the DV
  metadata; and
- the DV spec in `derivedVariables`, via `withDerivedVariableSpecs`.

**Result (2026-11-30, Coffee Shops, local stack): passed for a lineplot.**
`POST /eda/apps/standalone-map-xyrelationships/visualizations/lineplot` with
the DV "North South Divide" (a `categoricalRecoding` on the Region entity,
vocabulary `["Up North","Down South","Other"]` from
`/merging/derived-variables/metadata/variables`) as a hand-built categorical
`OverlayConfig`, plus the spec in `derivedVariables`, returned 200 with one
series per region: Down South (5 bins) and Up North (4 bins) for mean Seats by
year of Date opened (Coffee shop entity). No "Other" series appeared: either
no shop fell in it or unassigned records are omitted; not yet determined.
The request took over a minute on the slow local stack.
Not yet checked: the `timeseries` plugin, the marker-variable overlay
regression, and the behaviour of "Other"/unassigned records.

Pass: 200, with one series per region. Fail: the server cannot resolve the DV
type in `OverlaySpecification`. Then choose between a small service-eda change
and approach 3, and update this document. Also record, from the same spike,
what happens when the overlay variable is the marker variable (existing
behaviour, regression check).

Planning note: the Spike has not been run. Plan the work after it as a
spike-gated fork. service-eda is in scope for a small change if the Spike
needs one (the builder's call, noted as the author's assumption). Group labels
from the DV metadata (including any "Everything else" level) are the overlay
vocabulary; the builder checks how unassigned records appear.

## Design

### Create variables in the map

- A new tool-rail item beside Filter opens a **Sheet** (same slide-over
  mechanism as Filter) hosting the existing `CreateVariables` component. The
  map mounts `DerivedVariablesProvider` so DVs appear in pickers and requests.
- Signposting: when the Selection panel has a selection, it shows a short
  prompt such as "Want several map regions as colours on plots? Create a
  variable." linking to the Create variables sheet. It does not carry the
  selection over.
- DVs are excluded from Filter and from marker-variable pickers.

### Plots tab

- Right-hand drawer, a second tab beside Selection. A vertical stack of plots,
  each collapsible, with add / remove controls. Width: the Selection panel is
  460px, tight for time series, so the Plots tab can be widened.
- **Saved with the analysis.** Each plot is a visualisation in a
  `standalone-map-*` computation, tagged `applicationContext: 'map'` (not a
  marker type), so the map lists only its own plots.
- Per-plot **overlay choice**: none, the marker variable, or a DV. Options are
  disabled when the plot's variables or the study cannot support them.
- **Plot variables:** the pickers follow the standard visualisation input
  constraints, as in the workspace. A DV is a variable on its entity, so the
  same rules apply, and the output entity is found with the existing
  `leastAncestralEntity` logic (the author's call).
- **Marker-variable overlay:** see the open decision below.
- **Old plots:** map visualisations saved before phase 2 are tagged with a
  marker type, not `'map'`, so the filter excludes them. They stay in the
  analysis untouched (`map-redesign.md` §7). Check, in the plan, that the
  workspace tolerates `standalone-map-*` computations (list, rename, delete).
- Plot types: those the old map offered (scatterplot, lineplot, time series,
  histogram, barplot, boxplot, contingency table); the exact set is left to
  the builder, starting from what the old plugin registry offered.

### Scope control

- **One control for all plots**, above the stack: radio group
  **All | Viewport | Selection**, plus a checkbox to include the **time
  window** (the time-slider little filter). Every option includes the
  analysis's own filters (those set in the Filter tool). The viewport filter
  applies only in Viewport scope, the selection filter only in Selection
  scope, and the time-window checkbox is available in every scope.
- Stored in `appState` (alongside `selection` and `boundsZoomLevel`), not per
  plot, so a reloaded map restores it. Implemented by choosing which little
  filter functions feed one shared `useLittleFilters` call for the plots.
- Each plot shows its scope in its subtitle (replacing the old "for all visible
  data on map" wording). With **Selection** chosen and nothing selected, say so
  and show no plots' data, rather than silently falling back to viewport.
- The marker configuration's value filter is not applied (as for the old
  supporting plots).

### Workspace notice

On the regular workspace's Visualize tab, in small print:

> "The map has N plot(s) for this analysis. They can only be shown on the map.
> Open the map."

N counts visualisations in `standalone-map-*` computations (those tagged
`applicationContext: 'map'`). Hidden when N is 0. The link goes to the map
route for the same study and analysis. Plots shown in the workspace elsewhere,
if any, show the whole subset.

## Left to the builder

- The exact set and order of plot types, default plot on first open, and the
  add-plot UI.
- Whether the Plots tab's widen control is a toggle or a resize handle.
- Loading, empty and error states (including the VDI error) and how they are
  worded.
- Colours: DV overlays use the standard categorical palette; marker-variable
  overlays keep the marker colouring. Matching region colours between map and
  plot is out of scope here.
- Behaviour when a DV used by a plot is edited or deleted (the back end has no
  delete today; definitions are inline in the analysis).
- Zoom-level and filter-change behaviour of the Selection scope.

## Open items

- **Marker-variable overlay: decided, follows live.** A plot using the marker
  variable stores only "overlay = marker variable" and re-reads the active
  marker configuration's `overlayConfig`, so changing the marker variable or
  type changes the plot's colours. Each such plot's legend names the variable,
  and the option is disabled when the active marker type has no usable
  overlay. (Snapshotting was rejected: it can drift from the markers.)
- Spike result (blocks the plan).
- Whether `OverlayConfig` for a DV needs the DV's value order and a count of
  levels, or the server computes them.
