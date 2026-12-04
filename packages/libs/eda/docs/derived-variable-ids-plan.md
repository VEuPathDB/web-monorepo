# Content-addressed derived variable ids Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Give every derived variable (DV) an id hashed from its study,
study version and definition. Store definitions once, in a shared table
that analyses reference by id, and delete each definition when its last
reference goes.

**Architecture:** Both client and server compute the id. The client mints
it on save and rewrites references; the server recomputes and verifies it
on every analysis write. The user service keeps two new tables:
`derived_variable` (definitions, no owner) and
`analysis_derived_variable` (which analysis uses which id). Each analysis
create, update, import and delete changes both tables in one transaction,
and deletes definitions left with no reference. The stored descriptor
keeps only references; the analysis `GET` expands them back to full specs,
so the wire format doesn't change. Two new top-level `GET` endpoints read
definitions by id, scoped to a study.

**Tech Stack:**

- Back end (`service-eda`): Java 21, RAML, JUnit 5, plain JDBC and
  fgputil `SQLRunner`, HSQLDB stub for tests,
  `io.github.erdtman:java-json-canonicalization:1.1` (new).
- Front end (`web-monorepo`, `@veupathdb/eda`): React 17, TypeScript,
  io-ts, Web Crypto (`crypto.subtle`), Jest and React Testing Library.

**Spec:** `packages/libs/eda/docs/derived-variable-ids-design.md`. Section
numbers below (§) refer to it.

**User Testing:** as in `derived-variables-plan.md`: the local webpack dev
server at `http://localhost:8080/a/app/`, the local `service-eda`
container on port 8081, and a small dataset such as "Coffee Shops
Geo-Edition".

## Global Constraints

- **Repositories and branches:**
  - Back end: `/home/maccallr/work/EDA/service-eda`, branch `filter-defined-groups`.
  - Front end: `/home/maccallr/work/EDA/web-monorepo`, branch `map-phase2-plots-and-variables`.
  - Confirm both with the user before the first commit.
- **Back-end builds and tests use the composite build:**
  `./gradlew --include-build ../lib-eda-subsetting …`. Never commit the
  local `build.gradle.kts` change that the composite build needs.
- **RAML:** edit `api.raml` and files under `schema/url/`, then run
  `merge-raml generate-jaxrs` and commit the regenerated
  `schema/library.raml`. Never hand-edit `library.raml`.
- **TypeScript only:** new files are `.ts`/`.tsx`, with no `any` and no
  `@ts-ignore`.
- **Front-end tests:** `yarn workspace @veupathdb/eda test --watchAll=false <pattern>`.
- **Front-end build check:** `yarn workspace @veupathdb/eda build-npm-modules`.
- **Id:** `"DV_"` + lowercase hex of the first 16 bytes of SHA-256 of the
  UTF-8 JCS (RFC 8785) form of
  `["dv1", studyId, studyVersion, entityId, functionName, config]`, with
  object members whose value is `null` removed at every depth (array
  elements are never removed). Pattern: `^DV_[0-9a-f]{32}$`.
- **`studyId` in the hash** is the real study id: `studyMetadata.id` on
  the client, `DatasetPermissionEntry.getStudyId()` on the server. Never
  the analysis's `studyId` field, which holds a dataset id.
- **`studyVersion` in the hash** is the analysis's `studyVersion`, or `""`
  when absent or null.
- **Test vectors:** `packages/libs/eda/docs/derived-variable-id-vectors.json`
  is the source. Each repo's tests read a byte-identical copy (Tasks 1 and
  6). Never edit a copy alone.
- **SQL** runs on Postgres and on the HSQLDB stub (Oracle syntax mode,
  `us/stubdb/createDbSchema.sql`). No triggers.
- **Tables and columns** exactly as §5: `derived_variable(variable_id
  VARCHAR(35) PK, study_id VARCHAR(50), study_version VARCHAR(50),
  entity_id VARCHAR(50), function_name VARCHAR(256), config TEXT,
  created_at TIMESTAMP)` and `analysis_derived_variable(analysis_id,
  variable_id)` with the two foreign keys and the `variable_id` index.
- **Store endpoints:**
  `GET /derived-variables/{project-id}/studies/{study-id}/{derived-variable-id}`
  and `GET /derived-variables/{project-id}/studies/{study-id}?ids=…`.
  Authenticated, `allowStudyMetadata` on the study, at most 200 ids, 400
  for a malformed id. The response holds exactly `variableId, studyId,
  studyVersion, entityId, functionName, config`.
- **422 messages** for DV problems use the key `derivedVariables` and name
  the DV by its `displayName` in double quotes:
  - `"<name>": id does not match its definition`
  - `"<name>": same definition as "<other name>"`
  - `"<name>": uses <id>, which is not in this analysis`
- **Save errors in the UI:** banner text `This analysis could not be
  saved: <reason>`.
- **Commit messages:** a short imperative sentence, as in the existing
  history (for example "Add filterDefinedGroups derived variable plugin").

## Review Focus

1. **An analysis saved with no `descriptor` in the `PATCH`** (a rename,
   `isPublic`, notes, the client's "Copy of …" rename) must leave its DV
   references and definitions untouched. (Task 4,
   `patchWithoutDescriptorLeavesReferences`)
2. **An analysis with a DV some other analysis also uses:** deleting it
   keeps the shared definition, and the other analysis still loads. (Task
   4, `deletingOneOfTwoSharersKeepsDefinition`)
3. **A brand-new, unsaved analysis whose first change is a DV save** must
   create the analysis (`POST`) with the hashed id, not the editor's
   temporary UUID. (Task 9, `newAnalysisSavesHashedId`)
4. **A save rejected by the server** must not be marked saved. The next
   change must try again, and the banner must clear once a save works.
   (Task 8, `failedSaveStaysUnsavedAndRetriesOnNextChange`)
5. **Loading an analysis saved before this change** (descriptor holding
   full specs with UUID ids) on a dev database: the `GET` must return those
   specs as they are, not fail on a missing definition. (Task 4,
   `legacyFullSpecsPassThrough`)

---

## Part A — Back end (`service-eda`)

### Task 1: Compute DV ids, with the shared test vectors

**Files:**
- Modify: `gradle/libs.versions.toml` (add `util-jcs = { module = "io.github.erdtman:java-json-canonicalization", version = "1.1" }`)
- Modify: `build.gradle.kts` (add `implementation(libs.util.jcs)`)
- Create: `src/main/java/org/veupathdb/service/eda/common/derivedvars/DerivedVariableIds.java`
- Create: `src/test/resources/derived-variable-id-vectors.json` (copy of the web-monorepo source)
- Test: `src/test/java/eda/DerivedVariableIdsTest.java`

**Interfaces:**
- Produces, in `DerivedVariableIds`:
  - `public static final Pattern ID_PATTERN` (`^DV_[0-9a-f]{32}$`)
  - `public static boolean isId(String s)`
  - `public static String canonicalConfig(Object config)`: the JCS form of the config with null members removed (what the `config` column stores)
  - `public static String hashInput(String studyId, String studyVersion, DerivedVariableSpec spec)`: the JCS form of the whole hash input
  - `public static String of(String studyId, String studyVersion, DerivedVariableSpec spec)`
  - `public static List<String> parseIdList(String commaSeparated)`: splits on commas, rejects more than 200 ids or any id failing `isId` with `BadRequestException`

- [ ] **Step 1: Copy the vectors file**

Copy `web-monorepo/packages/libs/eda/docs/derived-variable-id-vectors.json`
to `src/test/resources/derived-variable-id-vectors.json` unchanged. Check
with `cmp` that the two files are byte-identical.

- [ ] **Step 2: Write the failing tests**

`DerivedVariableIdsTest`, reading the vectors with
`JsonUtil.Jackson.readTree` from the classpath resource:

- `vectorsMatch` (parameterised over `vectors[]`): parse `spec` into
  `DerivedVariableSpecImpl` with `JsonUtil.Jackson.treeToValue`, then
  `assertEquals(v.canonical, hashInput(v.studyId, v.studyVersion, spec))`
  and `assertEquals(v.id, of(v.studyId, v.studyVersion, spec))`. Pass
  `null` for a JSON `null` `studyVersion`.
- `nullVersionEqualsEmpty`: vectors 0 and 1 give the same id.
- `isIdAcceptsOnlyThePattern`: `true` for `DV_` + 32 lowercase hex;
  `false` for uppercase hex, 31 hex digits, a UUID, `null`.
- `parseIdListRejectsBadInput`: `"DV_…,bad"` and 201 valid ids each throw
  `BadRequestException`; two valid ids return both, in order.

- [ ] **Step 3: Run them to see them fail**

Run: `./gradlew --include-build ../lib-eda-subsetting test --tests eda.DerivedVariableIdsTest`
Expected: compilation failure, `DerivedVariableIds` not found.

- [ ] **Step 4: Implement `DerivedVariableIds`**

Build the hash input as a Jackson `ArrayNode` (`"dv1"`, studyId,
`studyVersion == null ? "" : studyVersion`, entityId, functionName,
`JsonUtil.Jackson.valueToTree(config)`). Remove null members recursively,
serialise it with `JsonUtil.Jackson`, then canonicalise with
`new JsonCanonicalizer(json).getEncodedString()`. Hash the UTF-8 bytes
with `MessageDigest.getInstance("SHA-256")`.

- [ ] **Step 5: Run the tests to see them pass**

Run: `./gradlew --include-build ../lib-eda-subsetting test --tests eda.DerivedVariableIdsTest`
Expected: PASS. If the numbers vector fails, the vector is right: it was
computed with ECMAScript number serialization, which JCS is defined by.
Fix the Java side, for example by making sure Jackson isn't turning
`1e21` into a form the canonicaliser parses differently.

- [ ] **Step 6: Commit**

```bash
git add gradle/libs.versions.toml build.gradle.kts src/main/java/org/veupathdb/service/eda/common/derivedvars src/test/resources/derived-variable-id-vectors.json src/test/java/eda/DerivedVariableIdsTest.java
git commit -m "Compute content-addressed derived variable ids"
```

### Task 2: Validate an analysis's DV list

**Files:**
- Create: `src/main/java/org/veupathdb/service/eda/user/derivedvars/DerivedVariableListValidator.java`
- Test: `src/test/java/eda/DerivedVariableListValidatorTest.java`

**Interfaces:**
- Consumes: `DerivedVariableIds.of`, `DerivedVariableIds.isId` (Task 1).
- Produces: `public static List<String> validate(String studyId, String studyVersion, List<DerivedVariableSpec> specs)`, returning the 422 messages from Global Constraints, in list order (an empty list means valid). Also `public static Set<String> inputIds(DerivedVariableSpec spec)`: every `variableId` passing `isId`, found in any object with string `entityId` and `variableId` members, at any depth of `config`.

- [ ] **Step 1: Write the failing tests**

Build specs with the vector ids (vector 0 id
`DV_e9270a9d7b1cf8ce1bbb8a89dec51249`, chained vector 7 id
`DV_2f79485b54718a62911003f4bee43e49`):

- `emptyListIsValid`
- `matchingIdsAreValid`: vectors 0 and 7 together, study `SCORECX01-1`, version `""`.
- `mismatchedIdIsRejected`: vector 0 with `variableId` `DV_000…0` → `["\"Region\": id does not match its definition"]`.
- `duplicateDefinitionIsRejected`: vector 0 twice, the second named "Copy" → contains `"\"Copy\": same definition as \"Region\""`.
- `missingInputIsRejected`: vector 7 alone → `["\"Region code\": uses DV_e9270a9d7b1cf8ce1bbb8a89dec51249, which is not in this analysis"]`.
- `inputIdsFindsNestedReferences`: a config with a DV id two levels deep inside an array, plus a non-DV `variableId` → only the DV id.

- [ ] **Step 2: Run them to see them fail**

Run: `./gradlew --include-build ../lib-eda-subsetting test --tests eda.DerivedVariableListValidatorTest`
Expected: compilation failure.

- [ ] **Step 3: Implement `DerivedVariableListValidator`**

Walk `config` as a Jackson tree (`valueToTree`) for `inputIds`. Report a
duplicate against the first spec with that id.

- [ ] **Step 4: Run the tests to see them pass**

Run: same command. Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add src/main/java/org/veupathdb/service/eda/user/derivedvars src/test/java/eda/DerivedVariableListValidatorTest.java
git commit -m "Validate an analysis's derived variable ids, duplicates and inputs"
```

### Task 3: Tables and the definition store

**Files:**
- Modify: `src/main/resources/org/veupathdb/service/eda/us/postgres/createDbSchema.sql` (add both tables, index and grants, following `edauser.analysis`)
- Modify: `src/main/resources/org/veupathdb/service/eda/us/stubdb/createDbSchema.sql` (drop the old `derived_variables` table and its foreign key; add both tables with `CLOB` for `config`)
- Create: `src/main/java/org/veupathdb/service/eda/user/derivedvars/DerivedVariableStore.java`
- Create: `src/main/java/org/veupathdb/service/eda/user/derivedvars/StoredDefinition.java`
- Test: `src/test/java/org/veupathdb/service/eda/user/model/DerivedVariableStoreTest.java` (next to `DbUpdateTest`, using `StubDb.getDataSource()`)

**Interfaces:**
- Produces:
  - `public record StoredDefinition(String variableId, String studyId, String studyVersion, String entityId, String functionName, String config)`, where `config` is canonical JSON
  - `public DerivedVariableStore(Connection connection, String schema)`, where `schema` is the user schema with its trailing dot (from `Resources.getUserDbSchema`), or `""` for the stub
  - `void insertIfAbsent(Collection<StoredDefinition> defs) throws SQLException`, which also sets `created_at`
  - `Set<String> referencedIds(String analysisId) throws SQLException`
  - `void addReferences(String analysisId, Collection<String> ids) throws SQLException`
  - `void removeReferences(String analysisId, Collection<String> ids) throws SQLException`
  - `int deleteUnreferenced(Collection<String> ids) throws SQLException`: deletes those ids that no row of `analysis_derived_variable` references
  - `List<StoredDefinition> find(Collection<String> ids) throws SQLException`
  - `List<StoredDefinition> findInStudy(String studyId, Collection<String> ids) throws SQLException`
- The store never commits, rolls back or closes the connection.

- [ ] **Step 1: Write the failing tests**

Each test opens a connection from `StubDb.getDataSource()` with
auto-commit off and rolls back afterwards, so tests don't see each
other's rows. Setup inserts a user and two analyses (`a1`, `a2`) with
plain SQL.

- `insertIfAbsentIsIdempotent`: insert the same definition twice → `find` returns one row equal to it.
- `referencesRoundTrip`: add `{x, y}` to `a1`, remove `x` → `referencedIds("a1")` is `{y}`.
- `deleteUnreferencedKeepsReferenced`: `x` referenced by `a2` only, `y` by nobody → `deleteUnreferenced({x, y})` returns 1, and `find({x, y})` returns only `x`.
- `deletingAnalysisCascadesReferences`: `DELETE FROM analysis WHERE analysis_id = 'a1'` → `referencedIds("a1")` is empty.
- `findInStudyIgnoresOtherStudies`: definitions in studies `S1` and `S2` → `findInStudy("S1", both ids)` returns only the `S1` one.
- `referenceToMissingDefinitionFails`: `addReferences("a1", {"DV_" + 32 zeros})` throws `SQLException` with SQLState starting `"23"`.

- [ ] **Step 2: Run them to see them fail**

Run: `./gradlew --include-build ../lib-eda-subsetting test --tests org.veupathdb.service.eda.user.model.DerivedVariableStoreTest`
Expected: compilation failure.

- [ ] **Step 3: Change both DDL files**

Use §5's table definitions. In Postgres they are in schema `edauser`, owned
by `userdb_owner`, with `SELECT` granted to `edauser_r` and `INSERT,
UPDATE, DELETE` to `edauser_w`.

- [ ] **Step 4: Implement `StoredDefinition` and `DerivedVariableStore`**

Use `PreparedStatement` throughout. `insertIfAbsent` uses one statement
per definition that inserts only when no row with that id exists. It must
run on both Postgres and HSQLDB. If a concurrent insert of the same id
wins, it raises a unique violation; Task 4 retries the write.

- [ ] **Step 5: Run the tests to see them pass**

Run: same command. Expected: PASS.

- [ ] **Step 6: Commit**

```bash
git add src/main/resources/org/veupathdb/service/eda/us src/main/java/org/veupathdb/service/eda/user/derivedvars src/test/java/org/veupathdb/service/eda/user/model/DerivedVariableStoreTest.java
git commit -m "Add the shared derived variable tables and store"
```

### Task 4: Analysis writes and reads go through the store

**Files:**
- Modify: `schema/url/common/merging.raml` (`DerivedVariableSpec` gains `description?: string`, `maxLength: 4000`), then `merge-raml generate-jaxrs`
- Create: `src/main/java/org/veupathdb/service/eda/user/derivedvars/AnalysisDerivedVariables.java`
- Create: `src/main/java/org/veupathdb/service/eda/user/derivedvars/Transactions.java`
- Modify: `src/main/java/org/veupathdb/service/eda/user/model/UserDataFactory.java` (`Connection` overloads)
- Modify: `src/main/java/org/veupathdb/service/eda/user/Utils.java` (`resolveStudyId`)
- Modify: `src/main/java/org/veupathdb/service/eda/user/service/UserService.java` (create, single `PATCH`, single delete, bulk delete, `GET`; remove the uniqueness check from `editAnalysis`, now in Task 2)
- Modify: `src/main/java/org/veupathdb/service/eda/user/service/ImportAnalysisService.java`
- Test: `src/test/java/org/veupathdb/service/eda/user/model/AnalysisDerivedVariablesTest.java`

**Interfaces:**
- Consumes: `DerivedVariableIds` (Task 1), `DerivedVariableListValidator` (Task 2), `DerivedVariableStore` and `StoredDefinition` (Task 3).
- Produces:
  - `public record PreparedDerivedVariables(List<StoredDefinition> definitions, List<DerivedVariableSpec> references, Set<String> ids)`, where `references` are the specs with `functionName` and `config` set to null
  - `AnalysisDerivedVariables.prepare(String studyId, String studyVersion, List<DerivedVariableSpec> specs)`: throws `UnprocessableEntityException(Map.of("derivedVariables", messages))` when Task 2 reports any problem
  - `AnalysisDerivedVariables.sync(DerivedVariableStore store, String analysisId, Optional<PreparedDerivedVariables> prepared)`:
    - Empty (the request carried no descriptor): does nothing.
    - Otherwise: inserts the definitions if absent, makes the references equal `ids`, then deletes those removed ids left with no reference.
  - `AnalysisDerivedVariables.referencedIds(DerivedVariableStore store, Collection<String> analysisIds)`: the union of their references, collected before a delete
  - `AnalysisDerivedVariables.cleanUp(DerivedVariableStore store, Set<String> ids)`: `deleteUnreferenced`, called after a delete
  - `AnalysisDerivedVariables.expand(DerivedVariableStore store, List<DerivedVariableSpec> stored)`:
    - Entries with a null `functionName` become full specs from the store, keeping the stored `displayName` and `description`.
    - Entries that already have a `functionName` pass through unchanged (Review Focus 5).
    - A missing definition throws `IllegalStateException`.
  - `Transactions.inTransaction(DataSource ds, SqlWork<T> work)`, with `@FunctionalInterface interface SqlWork<T> { T run(Connection c) throws Exception; }`:
    - Commits on success, and rolls back and rethrows on failure.
    - If the first failure has an `SQLException` with SQLState class `23` in its cause chain, runs `work` once more, on a fresh connection.
  - `UserDataFactory.insertAnalysis(Connection, AnalysisDetailWithUser)`, `updateAnalysis(Connection, AnalysisDetailWithUser)`, `deleteAnalyses(Connection, String...)`, and `derivedVariableStore(Connection)` (using its user schema)
  - `Utils.resolveStudyId(long userId, String datasetId)`: `PermissionService.getUserPermissions(userId, datasetId).getStudyId()`, or `ForbiddenException("No access to this analysis's study")` when there is no entry

- [ ] **Step 1: Check that `SQLRunner` takes a `Connection`**

Run `javap` on the fgputil jar on the test classpath for
`org.gusdb.fgputil.db.runner.SQLRunner`, and look for a constructor
taking `(java.sql.Connection, String, String)`.
- If it exists, the `Connection` overloads reuse the existing SQL and
  value arrays through it.
- If it doesn't, write them with `PreparedStatement`, binding the
  descriptor and other `CLOB` columns with `setString`.

- [ ] **Step 2: Write the failing tests**

`AnalysisDerivedVariablesTest`. The `prepare` tests are pure. The others
use the stub DB, with Task 3's setup and specs built from the vectors.
None of them calls `UserDataFactory`: its analysis-row methods read the
static `Resources`, which tests can't reach. Analysis rows are inserted
and deleted with plain SQL.

- `prepareReducesToReferences`: vector 0 → one reference with `entityId`, `variableId`, `displayName`, and null `functionName` and `config`; one definition whose `config` equals the canonical config.
- `prepareRejectsMismatch`: vector 0 with a wrong id → `UnprocessableEntityException`.
- `editReplacesAndDeletesOld`: `a1` synced with `{A}`, then `{A2}` → `find({A})` is empty and `referencedIds("a1")` is `{A2}`.
- `deletingOneOfTwoSharersKeepsDefinition`:
  1. `a1` and `a2` both reference `A`.
  2. `referencedIds(store, {"a1"})`, then `DELETE FROM analysis WHERE analysis_id = 'a1'`, then `cleanUp`.
  3. `find({A})` still returns it.
- `patchWithoutDescriptorLeavesReferences`: `a1` synced with `{A}`, then `sync(store, "a1", Optional.empty())` → references still `{A}`.
- `legacyFullSpecsPassThrough`: `expand` on a full spec with a UUID id returns it unchanged.
- `inTransactionRetriesOnceOnIntegrityViolation`, on `StubDb.getDataSource()`:
  - Work that throws an `SQLException` with SQLState `"23505"` on its first call and returns `"ok"` on its second → `"ok"`.
  - Work that throws it every time → the exception, after exactly two calls.

- [ ] **Step 3: Run them to see them fail**

Run: `./gradlew --include-build ../lib-eda-subsetting test --tests org.veupathdb.service.eda.user.model.AnalysisDerivedVariablesTest`
Expected: compilation failure.

- [ ] **Step 4: Implement `AnalysisDerivedVariables`, `Transactions`, the `UserDataFactory` overloads and `resolveStudyId`**

- [ ] **Step 5: Wire the service**

Each request runs in one `Transactions.inTransaction(Resources.getUserDataSource(), …)`:

- **Create (`POST`):**
  1. `prepare` with `resolveStudyId(user, entity.getStudyId())` and the request's `studyVersion`.
  2. Set the reduced references on the descriptor.
  3. `insertAnalysis(conn, …)`.
  4. `sync`.
- **Single `PATCH`:**
  - With a descriptor: the same steps, with `updateAnalysis(conn, …)`.
  - Without one: `updateAnalysis(conn, …)`, then `sync(…, Optional.empty())`.
- **Import:** the copied descriptor already holds references. `insertAnalysis(conn, …)`, then `addReferences` with the ids of its references. No definitions are copied.
- **Single and bulk delete:**
  1. `referencedIds` for the analyses.
  2. `deleteAnalyses(conn, …)`.
  3. `cleanUp`.
- **`GET` single analysis:** `expand` before responding.

- [ ] **Step 6: Run the tests to see them pass**

Run: `./gradlew --include-build ../lib-eda-subsetting test`
Expected: PASS, including the existing `AnalysisDescriptorDerivedVariablesTest`.

- [ ] **Step 7: Commit**

```bash
git add schema src/main/java/org/veupathdb/service/eda/user src/test/java/org/veupathdb/service/eda/user
git commit -m "Store analysis derived variables by reference and clean up unused definitions"
```

### Task 5: Replace the per-user store endpoints

**Files:**
- Modify: `api.raml` (remove `/users/{user-id}/derived-variables/{project-id}` and its child; add the top-level resource from Global Constraints, with query parameter `ids: string`)
- Modify: `schema/url/user/user.raml` (remove `DerivedVariablePostRequest`, `DerivedVariablePostResponse`, `DerivedVariableGetResponse`, `DerivedVariablePatchRequest`, `DerivedVariableProvenance`; add `DerivedVariableDefinition` with exactly the six response fields, `config: object`)
- Delete: `src/main/java/org/veupathdb/service/eda/user/model/DerivedVariableRow.java`, `DerivedVariableProvenance.java`
- Modify: `UserDataFactory.java` (remove the old `derived_variables` methods and constants), `UserService.java` (remove the four old endpoint methods and `validateDerivedVariablePostBody`)
- Create: `src/main/java/org/veupathdb/service/eda/user/service/DerivedVariableDefinitionService.java`
- Modify: `src/main/java/org/veupathdb/service/eda/Resources.java` (register it next to `UserService`)
- Test: `src/test/java/eda/DerivedVariableDefinitionsTest.java`

**Interfaces:**
- Consumes: `DerivedVariableIds.parseIdList` and `isId` (Task 1), `DerivedVariableStore.findInStudy` (Task 3).
- Produces: `DerivedVariableDefinitionService` implements the interface that `generate-jaxrs` creates for the new resource. `static DerivedVariableDefinition toResponse(StoredDefinition d)` parses `config` back to a JSON object.

- [ ] **Step 1: Write the failing test**

`DerivedVariableDefinitionsTest.toResponseHasOnlyDefinitionFields`:
serialise `toResponse(def)` with `JsonUtil.Jackson` and assert the field
names are exactly `{variableId, studyId, studyVersion, entityId,
functionName, config}`, and that `config` is an object equal to the
stored canonical JSON.

- [ ] **Step 2: Run it to see it fail**

Run: `./gradlew --include-build ../lib-eda-subsetting test --tests eda.DerivedVariableDefinitionsTest`
Expected: compilation failure.

- [ ] **Step 3: Change the RAML and regenerate**

Run: `./gradlew --include-build ../lib-eda-subsetting merge-raml generate-jaxrs`
Expected: success. Note the generated interface and method names for the new resource.

- [ ] **Step 4: Implement the service and remove the old code**

Each method makes these checks in order, then queries:

1. The caller is authenticated; otherwise 401.
2. The ids are valid: `isId` for the single form (400 if not), `parseIdList` for the bulk form.
3. `DatasetAccessClient.getStudyAccessByStudyId(studyId, userId)` gives `allowStudyMetadata`; otherwise 403.
4. Query with `findInStudy`. The single form returns 404 when nothing is found. The bulk form returns what it finds, in the order requested.

- [ ] **Step 5: Run all tests and build the docs**

Run: `./gradlew --include-build ../lib-eda-subsetting test generate-raml-docs`
Expected: PASS, with no remaining references to `DerivedVariableRow`.

- [ ] **Step 6: Commit**

```bash
git add api.raml schema src/main/java src/test/java docs
git commit -m "Replace per-user derived variable endpoints with study-scoped definition lookup"
```

---

## Part B — Front end (`web-monorepo`, `packages/libs/eda`)

### Task 6: Compute DV ids in the client

**Files:**
- Create: `src/lib/core/derivedVariables/ids.ts`
- Create: `src/lib/core/derivedVariables/derived-variable-id-vectors.json` (copy of `docs/derived-variable-id-vectors.json`)
- Modify: `src/setupTests.ts` (polyfill `TextEncoder` from `util` and `crypto` from `crypto.webcrypto` when missing, since jsdom lacks them)
- Test: `src/lib/core/derivedVariables/ids.test.ts`

**Interfaces:**
- Produces, in `ids.ts`:
  - `export const DERIVED_VARIABLE_ID_PATTERN = /^DV_[0-9a-f]{32}$/`
  - `export function isDerivedVariableId(id: string): boolean`
  - `export function canonicalJson(value: unknown): string`: removes object members whose value is `null` or `undefined` at every depth, sorts keys with the default string sort (UTF-16 code units), and serialises primitives with `JSON.stringify`
  - `export function derivedVariableId(studyId: string, studyVersion: string | null | undefined, spec: Pick<DerivedVariableSpec, 'entityId' | 'functionName' | 'config'>): Promise<string>`

- [ ] **Step 1: Copy the vectors file**

Copy `docs/derived-variable-id-vectors.json` to
`src/lib/core/derivedVariables/derived-variable-id-vectors.json` and check
with `cmp` that they are byte-identical.

- [ ] **Step 2: Write the failing tests**

`ids.test.ts`, importing the JSON:

- `it.each(vectors)` `'%s'`:
  - `canonicalJson(['dv1', v.studyId, v.studyVersion ?? '', v.spec.entityId, v.spec.functionName, v.spec.config])` equals `v.canonical`.
  - `await derivedVariableId(v.studyId, v.studyVersion, v.spec)` equals `v.id`.
- `isDerivedVariableId`: the same cases as Task 1's `isIdAcceptsOnlyThePattern`.

- [ ] **Step 3: Run them to see them fail**

Run: `yarn workspace @veupathdb/eda test --watchAll=false derivedVariables/ids`
Expected: FAIL, module `./ids` not found.

- [ ] **Step 4: Implement `ids.ts` and the polyfill**

- [ ] **Step 5: Run the tests to see them pass**

Run: same command. Expected: PASS.

- [ ] **Step 6: Commit**

```bash
git add packages/libs/eda/src/setupTests.ts packages/libs/eda/src/lib/core/derivedVariables/ids.ts packages/libs/eda/src/lib/core/derivedVariables/ids.test.ts packages/libs/eda/src/lib/core/derivedVariables/derived-variable-id-vectors.json packages/libs/eda/docs/derived-variable-id-vectors.json
git commit -m "Compute content-addressed derived variable ids in the client"
```

### Task 7: Reassign ids leaf-first and rewrite references

**Files:**
- Create: `src/lib/core/derivedVariables/chain.ts`
- Create: `src/lib/core/derivedVariables/rewrite.ts`
- Modify: `src/lib/workspace/CreateVariables/groupUISettings.ts` (add `renameGroupUISettings`)
- Test: `src/lib/core/derivedVariables/chain.test.ts`, `src/lib/core/derivedVariables/rewrite.test.ts`, `src/lib/workspace/CreateVariables/groupUISettings.test.ts` (create if absent)

**Interfaces:**
- Consumes: `derivedVariableId`, `isDerivedVariableId` (Task 6).
- Produces:
  - In `rewrite.ts`: `export function rewriteVariableIds<T>(value: T, idMap: ReadonlyMap<string, string>): T`. It returns a copy in which every object with string `entityId` and `variableId`, whose `variableId` is a key of `idMap`, gets the mapped id. Untouched subtrees keep their identity.
  - In `rewrite.ts`: `export function rewriteDescriptorIds(descriptor: AnalysisDescriptor, idMap: ReadonlyMap<string, string>): AnalysisDescriptor`: `rewriteVariableIds` on every field except `derivedVariables`.
  - In `chain.ts`: `export function derivedVariableInputIds(spec: DerivedVariableSpec): string[]`, with the same rule as the server's `inputIds`, in order of first appearance.
  - In `chain.ts`: `export function findDependants(specs: DerivedVariableSpec[], variableId: string): DerivedVariableSpec[]`, direct and indirect.
  - In `chain.ts`: `export class DuplicateDerivedVariableError extends Error { constructor(readonly existing: DerivedVariableSpec) }`
  - In `chain.ts`: `export async function reassignDerivedVariableIds(studyId: string, studyVersion: string | null | undefined, specs: DerivedVariableSpec[], updated: DerivedVariableSpec): Promise<{ specs: DerivedVariableSpec[]; saved: DerivedVariableSpec; idMap: Map<string, string> }>`
    1. `updated.variableId` is its current id (a temporary UUID for a new DV). It replaces the spec with that id, or is appended if there is none.
    2. Its new id is computed.
    3. Then each dependant, leaf-first: put the new ids into its `config` with `rewriteVariableIds`, then recompute its id.
    4. `idMap` holds every id that changed, including temporary to new.
    5. Throws `DuplicateDerivedVariableError` if any new id equals the id of a different spec in the list.
  - In `groupUISettings.ts`: `export function renameGroupUISettings(uiSettings: Record<string, unknown>, oldId: string, newId: string): Record<string, unknown>`

- [ ] **Step 1: Write the failing tests**

- `rewrite.test.ts`:
  - `rewritesNestedRefsOnly`: a descriptor-shaped object with refs in a visualization config, `starredVariables` and `dataTableConfig`, plus a non-matching ref → only the matching ones change, and `derivedVariables` is untouched by `rewriteDescriptorIds`.
  - `keepsIdentityWhenNothingChanges`: an empty map returns the same object (`toBe`).
- `chain.test.ts`, using vector 0 (as A) and vector 7 (as B, which takes A as input), study `SCORECX01-1`, version `''`:
  - `newSpecGetsHashedId`: `specs` empty, `updated` = vector 0 with a UUID id → `saved.variableId` is vector 0's id, and `idMap` maps the UUID to it.
  - `editingInputReassignsDependant`: specs [A, B]; `updated` = A with `unmappedValue` changed → `saved.variableId` differs from A's; B's `config.inputVariable.variableId` equals it; B's id equals `await derivedVariableId('SCORECX01-1', '', newB)`; `idMap` has two entries.
  - `renameKeepsId`: `updated` = A with another `displayName` → same id, empty `idMap`.
  - `duplicateIsRefused`: specs [A, C], where C is A's definition with another name and a UUID id; `updated` = C → `DuplicateDerivedVariableError` whose `existing` is A.
  - `findDependantsIsTransitive`: three-level chain → both dependants of the leaf.
- `groupUISettings.test.ts`, `renamesOnlyThatVariablesKeys`: keys `derivedVariable/old/group1`, `derivedVariable/old/group2`, `derivedVariable/other/group1` → the first two move to `new`.

- [ ] **Step 2: Run them to see them fail**

Run: `yarn workspace @veupathdb/eda test --watchAll=false derivedVariables/ groupUISettings`
Expected: FAIL, missing modules and exports.

- [ ] **Step 3: Implement `rewrite.ts`, `chain.ts` and `renameGroupUISettings`**

- [ ] **Step 4: Run the tests to see them pass**

Run: same command. Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add packages/libs/eda/src/lib/core/derivedVariables packages/libs/eda/src/lib/workspace/CreateVariables/groupUISettings*
git commit -m "Reassign derived variable ids leaf-first and rewrite their references"
```

### Task 8: Show save errors and keep failed saves unsaved

**Files:**
- Modify: `src/lib/core/hooks/analysis.ts`
- Create: `src/lib/core/utils/describeSaveError.ts`
- Modify: `src/lib/workspace/EDAWorkspaceHeading.tsx` (error `Banner` when `analysisState.saveError` is set)
- Modify: `src/lib/map/analysis/MapAnalysis.tsx` (the same banner, in a `MapFloatingErrorDiv` with children)
- Test: `src/lib/core/utils/describeSaveError.test.ts`, `src/lib/core/hooks/analysis.test.tsx` (create if absent)

**Interfaces:**
- Produces:
  - In `AnalysisState`: `setDescriptor: Setter<Analysis['descriptor']>`, which saves an unsaved analysis like the other setters; `saveError?: string`; and `hasUnsavedChanges`, true while a save is scheduled or `saveError` is set.
  - `export function describeSaveError(error: unknown): string`:
    - For a `FetchClientError`, take the body: the text after the message's second line. If it is JSON with `errors.general` and `errors.byKey`, join all their messages with `'; '`. If it has a string `message`, use that.
    - Otherwise use `` `${statusCode}` ``. For anything else, use `String(error)`.
- Behaviour:
  - `saveAnalysis` awaits `createAnalysis`, and resets the creating flag in a `finally`.
  - On failure, the autosave effect clears `updateScheduled` and sets `saveError`, so the next change schedules a new save.
  - On success, it clears `saveError`.

- [ ] **Step 1: Write the failing tests**

- `describeSaveError.test.ts`:
  - A 422 `FetchClientError` whose body is `{"status":"invalid-input","errors":{"general":[],"byKey":{"derivedVariables":["\"Region\": id does not match its definition"]}}}` → `"\"Region\": id does not match its definition"`.
  - A 403 with `{"status":"forbidden","message":"No access to this analysis's study"}` → that message.
  - A 500 with a non-JSON body → `"500"`.
  - `new Error('x')` → `"Error: x"`.
- `analysis.test.tsx`, rendering `useAnalysis` with a mocked `AnalysisClient` whose `updateAnalysis` rejects once and then resolves:
  - `failedSaveStaysUnsavedAndRetriesOnNextChange`:
    1. Make a change and advance the timers by 1000 ms → `saveError` is set and `hasUnsavedChanges` is true.
    2. Make another change and advance again → `updateAnalysis` was called twice, `saveError` is undefined and `hasUnsavedChanges` is false.
  - `setDescriptorReplacesWholeDescriptor`.

- [ ] **Step 2: Run them to see them fail**

Run: `yarn workspace @veupathdb/eda test --watchAll=false describeSaveError hooks/analysis`
Expected: FAIL.

- [ ] **Step 3: Implement**

Add a `descriptor` lens, `setDescriptor`, `saveError` state, the new
autosave error handling, and `describeSaveError`. Render both banners with
the text from Global Constraints. Add `setDescriptor: jest.fn()` to
`makeAnalysisState` in `VariableEditor.test.tsx`, so the type still
matches.

- [ ] **Step 4: Run the tests to see them pass**

Run: same command, then `yarn workspace @veupathdb/eda test --watchAll=false CreateVariables`.
Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add packages/libs/eda/src/lib/core packages/libs/eda/src/lib/workspace/EDAWorkspaceHeading.tsx packages/libs/eda/src/lib/map/analysis/MapAnalysis.tsx packages/libs/eda/src/lib/workspace/CreateVariables/VariableEditor.test.tsx
git commit -m "Show analysis save errors and keep failed saves unsaved"
```

### Task 9: The editor saves hashed ids and rewrites references

**Files:**
- Modify: `src/lib/workspace/CreateVariables/VariableEditor.tsx`
- Modify: `src/lib/workspace/CreateVariables/index.tsx` (only if `onSave` must handle the new id; selection follows `spec.variableId`)
- Test: `src/lib/workspace/CreateVariables/VariableEditor.test.tsx`

**Interfaces:**
- Consumes: `reassignDerivedVariableIds`, `findDependants`, `DuplicateDerivedVariableError` (Task 7); `rewriteDescriptorIds` (Task 7); `renameGroupUISettings` (Task 7); `setDescriptor` (Task 8); `useStudyMetadata().id` for the study id; `analysis.studyVersion`.
- Behaviour:
  - **`save()` becomes async:**
    1. Write the group UI settings under the current id, as today.
    2. `reassignDerivedVariableIds` with `toStoredSpec(draft, entities)`.
    3. One `setDescriptor(d => …, true)` that sets `derivedVariables`, applies `rewriteDescriptorIds`, and, for each `idMap` entry, `renameGroupUISettings` on `subset.uiSettings`.
    4. `onSave(saved)`.
  - **On a `DuplicateDerivedVariableError`,** nothing is written, and the editor shows `Same definition as "<existing.displayName>"` next to Save.
  - **`confirmDelete()`** is refused when `findDependants` is non-empty. It shows `Used by "<name>", "<name>"` and writes nothing.
  - **New DVs** still start with `newFilterDefinedGroupsSpec`'s UUID; the hash replaces it on first save.

- [ ] **Step 1: Write the failing tests**

In `VariableEditor.test.tsx`, wait for the async save with `waitFor`:

- `savesHashedId`: saving a new variable → `setDescriptor` was called once; applying its update to an empty descriptor gives one DV whose `variableId` passes `isDerivedVariableId` and equals `await derivedVariableId(studyId, '', spec)`.
- `editRewritesPlotReference`: a descriptor with a visualization referencing the DV; change a group label and save → the visualization's ref holds the new id, and the uiSettings keys moved.
- `renameKeepsId`: change only the name → same `variableId`, and the visualization is unchanged (`toBe`).
- `duplicateIsRefused`: a second variable with the same groups as an existing one → `setDescriptor` not called, and the text `Same definition as "Region"` is shown.
- `newAnalysisSavesHashedId`: with `analysis` a `NewAnalysis` → the update passed to `setDescriptor` carries the hashed id, and `createIfUnsaved` is `true`.
- `deleteRefusedWhenUsedAsInput`: descriptor holds vectors 0 and 7 (7 takes 0 as input); confirm deleting 0 → `setDescriptor` not called, and the text `Used by "Region code"` is shown.

- [ ] **Step 2: Run them to see them fail**

Run: `yarn workspace @veupathdb/eda test --watchAll=false CreateVariables`
Expected: FAIL.

- [ ] **Step 3: Implement**

Existing tests that assert `setDerivedVariables` calls switch to
`setDescriptor`. Replace the file's `applyDerivedVariablesUpdate` helper
with one that applies a `setDescriptor` update.

- [ ] **Step 4: Run the tests and the build check**

Run: `yarn workspace @veupathdb/eda test --watchAll=false`, then `yarn workspace @veupathdb/eda build-npm-modules`.
Expected: PASS and a clean build.

- [ ] **Step 5: Commit**

```bash
git add packages/libs/eda/src/lib/workspace/CreateVariables
git commit -m "Save derived variables under hashed ids and follow them in plots"
```

### Task 10: End-to-end check on the local stack

**Files:** none (findings go into the spec's status line, or new tasks).

- [ ] **Step 1: Rebuild and restart the local service** with the command in `derived-variables-plan.md`'s User Testing section. Apply the new tables to the local user DB.
- [ ] **Step 2: Create a DV in a new analysis.** In the network panel, check that the `POST` analysis body carries a `DV_` id. Check that the analysis `GET` returns the full spec.
- [ ] **Step 3: Plot it, then edit a group label.** The plot follows, with a new id in its config. In the user DB, check that the old definition row is gone and the new one is referenced.
- [ ] **Step 4: Build the same DV in a second analysis.** Check that it has the same id and there is one definition row. Delete the first analysis: the row remains. Delete the second: the row is gone.
- [ ] **Step 5: Call the store endpoint.** `GET /derived-variables/{project}/studies/{study}/{id}` returns the six fields; another study id gives 404; a malformed id gives 400.
- [ ] **Step 6: Make a save fail.** For example, temporarily send a wrong id from the browser console. The banner shows the 422 reason, and the next valid change saves and clears it.
