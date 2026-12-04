# Derived variables: content-addressed ids and a shared store (design)

Status: agreed 2026-12-04, not built. It changes how derived variables
are identified and stored. It builds on `derived-variables-design.md`,
whose §5.2 ("a UUID created by the client and kept across edits") and
§5.3 ("Save, edit, rename, delete replace the spec") it replaces. The
discussion behind it is in the doc "Content-addressed derived variable
ids" (2026-12-03).

## 1. Why

Derived variables (DVs) live only inside each analysis's descriptor,
under random UUIDs. That is enough for plots. It is not enough for what
comes next:

- **Subsetting by a DV.** A filter must be able to name a DV that a
  service can look up by id alone.
- **Materialised DVs.** DVs may later live in temporary tables, like
  ordinary variables. Those tables need an id that names exactly one
  definition, forever.
- **Reuse.** Two analyses, or two users, who build the same DV should
  share it.

An id that is a hash of the study id, study version and the DV's definition gives all
three: it is permanent (a definition never changes), unique (a
different definition gets a different id), and the same wherever the
same definition is built.

No DVs are in production use, so nothing needs to stay compatible. The
production Postgres schema has no `derived_variables` table; only the
HSQLDB stub does.

## 2. Goals, non-goals, anti-goals

**Goals**

- A DV's id is computed from its study, study version and definition, identically by
  the client and the server.
- Definitions are stored once, in a table keyed by that id, owned by no
  user.
- A saved analysis references its DVs by id. The stored descriptor
  keeps only the id, entity and the analysis's own name for each DV.
- A definition is deleted as soon as no saved analysis references it,
  without a cron job.
- A service can fetch definitions by id, scoped to a study.
- The design works for chained DVs (one DV as another's input), though
  the UI doesn't offer them yet.

**Non-goals**

- A UI for chained DVs, and the merge-service change they need
  (`DerivedVariableFactory` ordering requested variables by dependency,
  `derived-variables-design.md` §6).
- Subsetting by DV, materialised DV tables, and verifying DV ids in the
  merge, data and compute services. §8 says what they will need.
- Normalising equivalent definitions (§4.3).
- A UI for DV descriptions. The stored reference has room for one.

**Anti-goals** (failures even if everything else works)

- Editing a DV leaves a plot pointing at an id that no longer exists in
  the analysis.
- The client and server compute different ids for the same definition
  without the save failing.
- One user's DV name or description is shown to another user, other than
  through an analysis they shared.
- The store reveals anything a caller didn't already supply: no names,
  owners, analyses, creation times or reference counts. (A caller who
  writes out a whole definition can learn from a 200 that someone built
  it. That is accepted: they learn nothing they didn't write, and lookup
  by id alone is what later services need.)
- Definitions pile up with no analysis using them.
- A rejected save fails silently.

## 3. Approaches considered

**Who computes the id.**

- **Client computes, server verifies (chosen).** The client needs the id
  at once, to put in plots and `uiSettings` keys. For a chained DV it
  must compute ids leaf-first anyway, since a parent's definition holds
  its inputs' ids. The server recomputes every id on save and rejects a
  mismatch. Definitions enter the store only inside an analysis save, so
  none is ever stored without a reference.
- **Server mints on `POST /derived-variables` (rejected).** Every DV
  would need a round trip before anything could reference it: one per
  level of a chain. A DV posted but never saved into an analysis (tab
  closed within the 1 s autosave, analysis never saved) would be left
  unreferenced, needing a sweep.

**What the hash names the study by.**

- **The real study id (chosen),** `studyMetadata.id` on the client. The
  merge, compute and subsetting services all key on it, and
  `DatasetAccessClient.getStudyAccessByStudyId` checks access by it.
- **The analysis's `studyId` column (rejected).** Despite its name it
  holds a dataset id (`ImportAnalysisService.java`: "this method
  currently returns a dataset ID!!"; `AllAnalyses.tsx` looks it up in
  `datasetsById`).

**Where the stored descriptor keeps definitions.**

- **References only (chosen).** One source of truth: the descriptor
  keeps `{ entityId, variableId, displayName, description? }`, the table
  keeps definitions, and the server expands them on read.
- **A copy in the descriptor as well (rejected).** It would save a join
  on read, and could never drift, since definitions don't change. But it
  keeps two copies of every definition.

**Where unreferenced definitions are deleted.**

- **In the user service, in the analysis write's transaction
  (chosen).** Portable SQL that runs on the HSQLDB stub, so it can be
  tested here, and no trigger for the DBAs to accept. It misses analysis
  rows deleted outside the service; none are known.
- **A Postgres trigger on the reference table (rejected for now).** It
  would catch every path, but it is Postgres-only, so untestable against
  the stub. Revisit only if something outside the service is found to
  delete analysis rows.

## 4. The id

### 4.1 Definition

```
id = "DV_" + lowercase hex of the first 16 bytes of
     SHA-256( UTF-8( JCS( ["dv1", studyId, studyVersion, entityId, functionName, config] ) ) )
```

- `studyId`: the real study id (§3), not the dataset id.
- `studyVersion`: the analysis's `studyVersion`, or `""` when it is
  absent or null. Study versioning is not in production: the client
  always stores `''` (`core/types/analysis.ts:175`) and the server
  doesn't require a value (`AnalysisDetailWithUser.java:79`, "TODO: will
  eventually need to be non-empty"). So every id today is computed with
  `""`.
- `entityId`, `functionName`, `config`: from the DV's spec.
- `"dv1"`: a version tag, so the canonical form can change later without
  new ids colliding with old ones.
- JCS: RFC 8785 JSON Canonicalization: object keys sorted by UTF-16 code
  units, no whitespace, numbers and strings serialised as ECMAScript's
  `JSON.stringify` does.
- Before canonicalising, object members whose value is `null` are
  removed, at every depth. Array elements are never removed or
  reordered.
- The result is 35 characters.

### 4.2 What is left out, and why

- `displayName` and `description`: renaming must not change the id, and
  they are the user's own text, kept per analysis (§5).
- `variableId`: it is the output.

The study version is included, not left out: a new release can drop or
change a variable a DV reads, so the same definition on two releases is
two different variables.

### 4.3 Consequences

- Array order is kept because rules and groups are first-match-wins:
  order changes values.
- Equivalent definitions written differently (a group's AND-ed filters
  in another order; `unmappedValue: ""` versus absent) get different
  ids. That loses reuse, never correctness. Normalising them later means
  a new version tag.
- Editing a DV changes its id. Renaming it doesn't.
- Once versioning is live, moving an analysis to a new study version
  changes all its DV ids, and the client rewrites them as it does after
  an edit (§9). Nothing does this today.
- A DV whose `config` names another DV holds that DV's id, so a change
  to the inner DV changes the outer DV's id. Cycles can't be written.
- Two DVs in one analysis with the same definition get the same id.
  The analysis may hold it only once.

### 4.4 Shared test vectors

One JSON file of `{ studyId, studyVersion, spec, id }` cases is checked
into both repos, byte-identical, and run by both test suites. It covers
at least: an empty and a non-empty `studyVersion`, a missing
`studyVersion` giving the same id as `""`, key order, nested objects, a `null` member, integers written with and
without `.0`, a fraction, an exponent, non-ASCII and escaped
characters in strings, an empty `config`, and a chained spec whose
`config` holds another vector's id.

## 5. Storage

Tables, in `edauser`, in both `us/postgres/createDbSchema.sql` and
`us/stubdb/createDbSchema.sql` (the stub's existing per-user
`derived_variables` table is removed):

```sql
CREATE TABLE derived_variable (
  variable_id   VARCHAR(35) NOT NULL PRIMARY KEY,  -- DV_ + 32 hex
  study_id      VARCHAR(50) NOT NULL,              -- real study id
  study_version VARCHAR(50) NOT NULL,              -- '' until versioning exists
  entity_id     VARCHAR(50) NOT NULL,
  function_name VARCHAR(256) NOT NULL,
  config        TEXT NOT NULL,                     -- canonical JSON of config
  created_at    TIMESTAMP NOT NULL
);

CREATE TABLE analysis_derived_variable (
  analysis_id VARCHAR(50) NOT NULL
    REFERENCES analysis (analysis_id) ON DELETE CASCADE,
  variable_id VARCHAR(35) NOT NULL
    REFERENCES derived_variable (variable_id),
  PRIMARY KEY (analysis_id, variable_id)
);
CREATE INDEX analysis_derived_variable_var_idx
  ON analysis_derived_variable (variable_id);
```

Postgres grants follow the existing tables' pattern (owner
`userdb_owner`, `SELECT` to `edauser_r`, `INSERT, UPDATE, DELETE` to
`edauser_w`). The stub uses its own column types (`CLOB`) as it does
today.

**The stored descriptor** keeps, per DV, only
`{ entityId, variableId, displayName, description? }`. The name and
description belong to the analysis: two analyses sharing a definition
can name it differently, and a copy made by import or public sharing
carries the names with it.

**The wire format doesn't change.** The client sends, and receives,
full `DerivedVariableSpec`s in `descriptor.derivedVariables`. The server
splits them on write and expands them on read.

## 6. Analysis writes and reads

Every write below runs in one database transaction.

### 6.1 Create (`POST` analyses) and update (`PATCH` with a descriptor)

1. Map the analysis's dataset id to its study id through the owner's
   permissions entry (`DatasetPermissionEntry.getStudyId()`). If there
   is none, reject with 403.
2. Validate `descriptor.derivedVariables`. On any failure reject with
   422, naming the DV:
   - each spec's `variableId` equals the id computed from it (§4.1);
   - ids are unique within the analysis;
   - every `{ entityId, variableId }` object inside any `config`, at any
     depth, whose `variableId` starts with `DV_`, is itself in the list
     (closure).
3. Insert each definition that isn't already stored.
4. Make the analysis's reference rows equal its id list: insert the
   added ids, delete the removed ones.
5. Delete each removed id's definition if no reference to it is left.
6. Store the descriptor with each DV reduced to its reference (§5).

If step 3 or 4 hits a foreign-key or unique-key violation (another
transaction deleted or inserted the same definition concurrently), the
whole write is retried once.

A `PATCH` whose id list is unchanged skips steps 3 to 5.

### 6.2 Import and copy

The new analysis gets reference rows for the same ids. No definition is
copied. The step-1 mapping uses the importing user's permissions, which
`ImportAnalysisService` already checks.

### 6.3 Delete (single and bulk)

Collect the deleted analyses' ids first, delete the analyses (their
reference rows cascade), then delete those definitions left with no
reference.

### 6.4 Guest-to-registered transfer

Nothing changes: references are by analysis, not user.

### 6.5 Read (`GET` an analysis)

Expand each reference to a full spec with one
`SELECT … WHERE variable_id IN (…)`. A reference whose definition is
missing is a server error, since the foreign key forbids it.

## 7. Store endpoints

The per-user endpoints go: `GET` and `POST
/users/{user-id}/derived-variables/{project-id}`, and `GET` and `PATCH
…/{derived-variable-id}`, with `DerivedVariableRow`,
`DerivedVariableProvenance` and their RAML types. In their place, a new
top-level resource (definitions have no owner, so no `{user-id}`; the
merge service's DV endpoints are under `/merging`, so the path is free):

- `GET /derived-variables/{project-id}/studies/{study-id}/{derived-variable-id}`
- `GET /derived-variables/{project-id}/studies/{study-id}?ids=<id>,<id>,…`

Both need an authenticated caller (a guest is fine). Each checks once,
before reading the database, that the caller has
`allowStudyMetadata` on the study
(`DatasetAccessClient.getStudyAccessByStudyId`), else 403. The query is
`WHERE study_id = ? AND variable_id IN (…)`, so an id from another study
is not found (404 for the single form; left out of the bulk form's
result). Ids not matching `DV_` + 32 hex are rejected with 400 before
any query.

The URLs name the study but not the version: the version is already
part of the id. The response holds only `{ variableId, studyId,
studyVersion, entityId, functionName, config }`: no `created_at`, no names, no reference count, so it reveals
nothing about who else uses a definition.

There is no endpoint to create, edit or delete a single DV. Renaming is
an analysis save.

## 8. What later work will need

- **Merge, data and compute services** receive full specs and use the id
  only as a column name today. Once they key results or tables on a DV
  id, they must recompute the id from the spec, or load the spec by id,
  so a mismatched id can't fill a shared cache with wrong data.
- **Materialised tables** can be named from the id (35 characters,
  inside Postgres's 63-byte identifier limit with a short prefix).
  Definitions never change, and the id already names the study version,
  so these tables expire on their own schedule rather than following
  definition deletes.
- **Study versioning**, when it reaches production, must give the
  analysis a non-empty `studyVersion`, and the client must recompute and
  rewrite DV ids when an analysis moves to a new version (§4.3).
  Analyses still on `""` keep their ids.
- **Chained DVs** need the merge-service ordering fix (non-goals).

## 9. Client behaviour

- **Minting.** `derivedVariableId(studyId, spec): Promise<string>` in
  `core/derivedVariables`, using JCS and `crypto.subtle.digest`. It
  replaces `uuid()` for DV ids. A new DV gets its id when first saved.
- **Saving an edit.** If the id changes:
  1. Recompute the ids of every DV that, directly or through others,
     takes the edited one as input, leaf-first, substituting new ids
     into their `config`s.
  2. Replace every `{ entityId, variableId }` object pointing at an old
     id anywhere in the descriptor.
  3. Move `subset.uiSettings` keys `derivedVariable/<old id>/group<n>` to
     the new id.
- **Identical definitions.** If a save would give a DV the same id as
  another DV in the analysis, the editor refuses it and names the other
  DV.
- **Deleting a DV** that another DV takes as input is refused, naming
  the dependant. (Unreachable until chaining is offered; it keeps the
  closure rule from failing a save.)
- **Renaming** changes only `displayName`; the id stays.
- **A rejected save** (any non-2xx from the analysis `POST` or `PATCH`,
  including 422 and 403) shows a visible error with the server's
  message, and the analysis stays marked as having unsaved changes. The
  next change, or a reload, tries again. There is no automatic retry
  loop, and no DV is dropped to make a save succeed. Today
  `saveAnalysis` (`core/hooks/analysis.ts`) clears its flag whether or
  not the save worked; that changes.

## 10. Left to the builder

- The JCS implementation in each language (a library or a short
  implementation), as long as the shared vectors pass.
- How the user service holds one transaction across statements, and how
  it inserts a definition only if absent in SQL that runs on both
  Postgres and HSQLDB.
- The exact 422 error shape, following `UnprocessableEntityException`
  use elsewhere in `UserService`.
- Where the client keeps the descriptor-rewriting helper, next to
  `references.ts`.
