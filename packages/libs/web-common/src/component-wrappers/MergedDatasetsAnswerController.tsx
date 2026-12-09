import {
  useMemo,
  useState,
  useCallback,
  useEffect,
  useRef,
  ComponentType,
  ReactNode,
} from 'react';
import { useWdkService } from '@veupathdb/wdk-client/lib/Hooks/WdkServiceHook';
import { Loading } from '@veupathdb/wdk-client/lib/Components';
import {
  AttributeField,
  RecordInstance,
  Question,
  RecordClass,
} from '@veupathdb/wdk-client/lib/Utils/WdkModel';
import { preorderSeq } from '@veupathdb/wdk-client/lib/Utils/TreeUtils';
import {
  isQualifying,
  getId,
} from '@veupathdb/wdk-client/lib/Utils/CategoryUtils';
import {
  DatasetSourceFilters,
  DatasetSourceIcon,
  getDatasetCategory,
  parseYesNo,
  useDatasetSourceFilter,
} from './datasetSourceCategory';

import './MergedDatasetsAnswerController.scss';

interface HarmonizedAttribute {
  displayName: string;
  datasetAttrName: string | null;
  userDatasetAttrName: string | null;
  metadata: AttributeField;
}

interface NormalizedRecord extends RecordInstance {
  dataset_source: 'dataset' | 'userdataset';
  is_public?: boolean;
  owner_is_veupathdb_curator?: boolean;
}

interface MergedState {
  records: NormalizedRecord[];
  harmonizedAttributes: HarmonizedAttribute[];
  allHarmonizedAttributes: HarmonizedAttribute[];
  defaultVisibleDisplayNames: string[];
}

export interface MergedDatasetsConfig {
  datasetRecordClassName: string;
  datasetQuestionName: string;
  userDatasetRecordClassName: string;
  userDatasetQuestionName: string;
  /**
   * Hook returning a predicate applied (client-side) to the merged records,
   * in addition to the source-category filter. It is called unconditionally
   * on every render, so it must be a stable hook (config is fixed at creation).
   * Sites with no record-level filtering (e.g. clinepi, which has no organism
   * preferences) can pass `useShowAllRecords`.
   */
  useRecordFilter: () => (record: NormalizedRecord) => boolean;
  renderPrimaryKeyCellContent: (cellProps: {
    value: unknown;
    attribute: AttributeField;
    record: NormalizedRecord;
    recordClass: RecordClass;
    CellContent: ComponentType<any>;
  }) => ReactNode;
}

// Default sort, by display name; resolved to the merged internal id once the
// harmonized attributes are known.
const DEFAULT_SORT_DISPLAY_NAME = 'Date and Version';

type LocalSorting = Array<{ attributeName: string; direction: 'ASC' | 'DESC' }>;

const showAllRecords = () => true;

/** A `useRecordFilter` that keeps every record (stable identity). */
export function useShowAllRecords() {
  return showAllRecords;
}

export function createMergedDatasetsAnswerController(
  config: MergedDatasetsConfig
): ComponentType<any> {
  return function MergedDatasetsAnswer(props: any) {
    const { visibility, setVisibility } = useDatasetSourceFilter();
    const recordFilter = config.useRecordFilter();

    const toSourceInfo = useCallback(
      (record: NormalizedRecord) => ({
        isUserDataset: record.dataset_source !== 'dataset',
        isPublic: record.is_public === true,
        ownerIsVeupathdbCurator: record.owner_is_veupathdb_curator === true,
      }),
      []
    );

    const [userSelectedColumns, setUserSelectedColumns] = useState<
      AttributeField[] | null
    >(null);
    const DefaultComponent = props.DefaultComponent;

    // null until the user (or a prior Redux sort) chooses a sort; then the
    // default is used (see localSorting below).
    const [chosenSorting, setLocalSorting] = useState<LocalSorting | null>(
      null
    );

    // Store both record classes for custom cell rendering
    const [datasetRecordClass, setDatasetRecordClass] =
      useState<RecordClass | null>(null);
    const [userDatasetRecordClass, setUserDatasetRecordClass] =
      useState<RecordClass | null>(null);

    // Set when merging fails, so the page can say why instead of spinning forever.
    const [mergeError, setMergeError] = useState<string | null>(null);

    const mergedState: MergedState | null | undefined = useWdkService(
      async (wdkService) => {
        try {
          // 1. Fetch metadata (record classes, questions, and ontology)
          const [
            fetchedDatasetRecordClass,
            fetchedUserDatasetRecordClass,
            datasetQuestion,
            userDatasetQuestion,
            ontology,
          ] = await Promise.all([
            wdkService.findRecordClass(config.datasetRecordClassName),
            wdkService.findRecordClass(config.userDatasetRecordClassName),
            wdkService.findQuestion(config.datasetQuestionName),
            wdkService.findQuestion(config.userDatasetQuestionName),
            wdkService.getCategoriesOntology(),
          ]);

          // Store record classes for custom cell rendering
          setDatasetRecordClass(fetchedDatasetRecordClass);
          setUserDatasetRecordClass(fetchedUserDatasetRecordClass);

          // 2. Get attribute names with scope='results' from ontology for each record class
          const datasetResultAttributeNames = preorderSeq(ontology.tree)
            .filter(
              isQualifying({
                scope: 'results',
                targetType: 'attribute',
                recordClassName: fetchedDatasetRecordClass.fullName,
              })
            )
            .map(getId)
            .toArray();

          const userDatasetResultAttributeNames = preorderSeq(ontology.tree)
            .filter(
              isQualifying({
                scope: 'results',
                targetType: 'attribute',
                recordClassName: fetchedUserDatasetRecordClass.fullName,
              })
            )
            .map(getId)
            .toArray();

          // 3. Filter attributes to only those with result scope (plus primary_key)
          const allDatasetAttrs = fetchedDatasetRecordClass.attributes.filter(
            (attr) =>
              datasetResultAttributeNames.includes(attr.name) ||
              attr.name === 'primary_key'
          );
          const allUserDatasetAttrs =
            fetchedUserDatasetRecordClass.attributes.filter(
              (attr) =>
                userDatasetResultAttributeNames.includes(attr.name) ||
                attr.name === 'primary_key'
            );

          // 4. Harmonize ALL attributes (not just defaults) so Add Columns shows everything
          const allHarmonizedAttributes = harmonizeAttributes(
            allDatasetAttrs,
            allUserDatasetAttrs
          );
          assertUniqueMergedIds(allHarmonizedAttributes);

          // 5. Get question defaults to determine which to fetch initially
          const datasetDefaultAttrNames = datasetQuestion.defaultAttributes;
          const userDatasetDefaultAttrNames =
            userDatasetQuestion.defaultAttributes;

          // 6. Build list of default attributes to fetch from harmonized set
          const harmonizedAttributes = allHarmonizedAttributes.filter(
            (attr) => {
              const inDatasetDefaults =
                attr.datasetAttrName &&
                datasetDefaultAttrNames.includes(attr.datasetAttrName);
              const inUserDatasetDefaults =
                attr.userDatasetAttrName &&
                userDatasetDefaultAttrNames.includes(attr.userDatasetAttrName);
              return inDatasetDefaults || inUserDatasetDefaults;
            }
          );

          // 7. Create modified attribute metadata that uses the merged internal id as the name
          // (the dataset attribute name, else the user dataset one). Exception: keep
          // primary_key as 'primary_key' so WDK renders it as a link
          const harmonizedAttributesWithMergedIdAsKey =
            withMergedIdAsKey(harmonizedAttributes);

          // 8. Determine default visible attributes (union of both question defaults)
          // Use allHarmonizedAttributes here, not the filtered harmonizedAttributes
          const defaultVisibleDisplayNames = getDefaultVisibleAttributes(
            datasetQuestion,
            userDatasetQuestion,
            fetchedDatasetRecordClass,
            fetchedUserDatasetRecordClass,
            allHarmonizedAttributes
          );

          // 9. Extract all native attribute names for each record type.
          // Fetch every result-scope attribute, not just the question defaults:
          // the Add/Remove Columns panel offers all of them, and adding a column
          // does not trigger a re-fetch (the useWdkService deps below are empty),
          // so any attribute missing here renders as an empty column with no error.
          // Also reused below (step 11) to normalize records.
          const allHarmonizedWithMergedIdAsKey = withMergedIdAsKey(
            allHarmonizedAttributes
          );

          const datasetAttrsToFetch = allHarmonizedWithMergedIdAsKey
            .map((a) => a.datasetAttrName)
            .filter((name): name is string => name !== null);

          const userDatasetAttrsToFetch = allHarmonizedWithMergedIdAsKey
            .map((a) => a.userDatasetAttrName)
            .filter((name): name is string => name !== null);

          // The source-category filter needs this attribute even when its column
          // is hidden, so pin it explicitly rather than relying on harmonization
          // to carry it through.
          if (!userDatasetAttrsToFetch.includes('owner_is_veupathdb_curator')) {
            userDatasetAttrsToFetch.push('owner_is_veupathdb_curator');
          }

          // 10. Fetch data in parallel (no server-side sorting; merged list is sorted client-side)
          const reportConfig = {
            tables: [],
            pagination: { offset: 0, numRecords: 4000 },
          };

          const [datasetsAnswer, userDatasetsAnswer] = await Promise.all([
            wdkService.getAnswerJson(
              {
                searchName: config.datasetQuestionName,
                searchConfig: { parameters: {} },
              },
              { ...reportConfig, attributes: datasetAttrsToFetch }
            ),
            wdkService
              .getAnswerJson(
                {
                  searchName: config.userDatasetQuestionName,
                  searchConfig: { parameters: {} },
                },
                { ...reportConfig, attributes: userDatasetAttrsToFetch }
              )
              .catch((err: any) => {
                console.warn('Failed to fetch user datasets:', err);
                return {
                  records: [],
                  meta: { totalCount: 0, responseCount: 0 },
                };
              }),
          ]);

          // 11. Normalize records
          // Use allHarmonizedWithMergedIdAsKey (from step 9) so all possible columns are initialized (prevents sorting errors)
          const normalizedDatasets = normalizeRecords(
            datasetsAnswer.records,
            allHarmonizedWithMergedIdAsKey,
            'dataset'
          );

          const normalizedUserDatasets = normalizeRecords(
            userDatasetsAnswer.records,
            allHarmonizedWithMergedIdAsKey,
            'userdataset'
          );

          // 12. Merge
          const mergedRecords = [
            ...normalizedDatasets,
            ...normalizedUserDatasets,
          ];

          // When the dataset side has no rows at all (e.g. clinepi-site
          // today, before curated datasets are populated), offering or
          // defaulting to its columns would just be a wall of empty cells
          // and dead entries in Add Columns. Drop columns that exist ONLY
          // on the dataset side from both the default-visible set and the
          // Add Columns list; shared columns (meaningful for the
          // userdataset rows present) stay available. Row normalization
          // above still uses the full, unfiltered attribute set — sorting
          // depends on every record having every attribute key, even as
          // null — so this only affects what the UI offers, not the data.
          // Re-evaluated on every load (this effect has empty deps and
          // fetches once per page load), so the columns reappear
          // automatically once the dataset side has real rows again — no
          // code change needed then.
          const isDatasetOnlyColumn = (attr: HarmonizedAttribute) =>
            attr.datasetAttrName != null && attr.userDatasetAttrName == null;

          const uiHarmonizedAttributes =
            datasetsAnswer.records.length === 0
              ? allHarmonizedWithMergedIdAsKey.filter(
                  (attr) => !isDatasetOnlyColumn(attr)
                )
              : allHarmonizedWithMergedIdAsKey;

          const visibleDisplayNames = defaultVisibleDisplayNames.filter(
            (displayName) =>
              uiHarmonizedAttributes.some(
                (attr) => attr.displayName === displayName
              )
          );

          return {
            records: mergedRecords,
            harmonizedAttributes: harmonizedAttributesWithMergedIdAsKey,
            allHarmonizedAttributes: uiHarmonizedAttributes,
            defaultVisibleDisplayNames: visibleDisplayNames,
          };
        } catch (error) {
          console.error('Error fetching/merging datasets:', error);
          setMergeError(error instanceof Error ? error.message : String(error));
          return null;
        }
      },
      [] // Empty deps - only fetch once on mount, don't re-fetch on sorting/column changes
    );

    const localSorting: LocalSorting = useMemo(() => {
      if (chosenSorting) return chosenSorting;
      const defaultAttr = mergedState?.allHarmonizedAttributes.find(
        (a) => a.displayName === DEFAULT_SORT_DISPLAY_NAME
      );
      return defaultAttr
        ? [{ attributeName: defaultAttr.metadata.name, direction: 'DESC' }]
        : [];
    }, [chosenSorting, mergedState]);

    // Capture the Redux sort at mount time. If the user had previously sorted
    // this page in the same SPA session, Redux still holds that value.
    // We apply it once mergedState is available (needed for backend→display name mapping).
    const initialReduxSortingRef = useRef(
      props.stateProps.displayInfo?.sorting
    );

    useEffect(() => {
      if (!mergedState) return;
      const reduxSorting = initialReduxSortingRef.current;
      if (
        !reduxSorting?.length ||
        (reduxSorting.length === 1 &&
          reduxSorting[0].attributeName === 'primary_key')
      ) {
        return; // No meaningful prior sort; keep the default sort
      }
      setLocalSorting(
        reduxSorting.map((s: { attributeName: string; direction: string }) => {
          const found = mergedState.allHarmonizedAttributes.find(
            (a) =>
              a.metadata.name === s.attributeName ||
              a.datasetAttrName === s.attributeName ||
              a.userDatasetAttrName === s.attributeName
          );
          return {
            attributeName: found ? found.metadata.name : s.attributeName,
            direction: s.direction.toUpperCase() as 'ASC' | 'DESC',
          };
        })
      );
    }, [mergedState]); // eslint-disable-line react-hooks/exhaustive-deps

    // Filter by source category
    const filteredRecords = useMemo(() => {
      if (!mergedState) return [];
      return mergedState.records.filter(
        (record) =>
          visibility[getDatasetCategory(toSourceInfo(record))] &&
          recordFilter(record)
      );
    }, [mergedState, visibility, toSourceInfo, recordFilter]);

    // Sort the merged list client-side so datasets and user datasets are
    // interleaved correctly rather than appearing as two separate sorted blocks.
    // localSorting uses column keys (merged internal ids) and defaults to
    // DEFAULT_SORT_DISPLAY_NAME; updated on user sort changes.
    const sortedRecords = useMemo(() => {
      if (!localSorting.length) return filteredRecords;
      return [...filteredRecords].sort((a, b) => {
        for (const s of localSorting) {
          const aVal = String(
            a.attributes[s.attributeName] ?? ''
          ).toLowerCase();
          const bVal = String(
            b.attributes[s.attributeName] ?? ''
          ).toLowerCase();
          if (aVal < bVal) return s.direction === 'ASC' ? -1 : 1;
          if (aVal > bVal) return s.direction === 'ASC' ? 1 : -1;
        }
        return 0;
      });
    }, [filteredRecords, localSorting]);

    // Compute visible attributes - use user selections if available, otherwise defaults
    const visibleAttributes = useMemo(() => {
      if (!mergedState) return [];

      // If user has explicitly selected columns, use those
      if (userSelectedColumns) {
        return userSelectedColumns;
      }

      // Otherwise use our merged defaults (union of Dataset + UserDataset defaults)
      const defaults = mergedState.allHarmonizedAttributes
        .filter((a: HarmonizedAttribute) =>
          mergedState.defaultVisibleDisplayNames.includes(a.displayName)
        )
        .map((a: HarmonizedAttribute) => a.metadata);

      return defaults;
    }, [mergedState, userSelectedColumns]);

    // Intercept column changes to manage our own state.
    // Strip the synthetic source icon column here since it is always
    // re-prepended below; it is isRemovable: false so it always round-trips
    // back through this handler, and without stripping it here it would
    // end up duplicated once prepended again.
    const handleChangeColumns = useCallback(
      (newColumns: AttributeField[]) => {
        const filteredColumns = newColumns.filter(
          (attr) => attr.name !== '__source_icon__'
        );
        setUserSelectedColumns(filteredColumns);

        // If the column currently being sorted on was just removed, WDK's
        // Answer view falls back to sorting by the first visible column,
        // which for us is always the unsortable, valueless icon column and
        // crashes. Reset sorting to the default (primary_key) instead.
        const sorting = props.stateProps.displayInfo?.sorting;
        const sortedAttrName = sorting?.[0]?.attributeName;
        const sortedAttrStillVisible = filteredColumns.some(
          (attr) => attr.name === sortedAttrName
        );
        if (sortedAttrName && !sortedAttrStillVisible) {
          props.dispatchProps.changeSorting([
            { attributeName: 'primary_key', direction: 'ASC' },
          ]);
        }
      },
      [props.stateProps.displayInfo, props.dispatchProps]
    );

    // Create a synthetic attribute for the source icon column
    const sourceIconAttribute: AttributeField = useMemo(
      () => ({
        name: '__source_icon__',
        displayName: ' ',
        help: '',
        isDisplayable: true,
        isRemovable: false,
        isSortable: false,
        isInReport: true,
        truncateTo: 0,
        type: 'string',
        align: 'center',
        formats: [],
      }),
      []
    );

    // Prepend icon column to allAttributes and visibleAttributes
    const allAttributesWithIcon = useMemo(() => {
      if (!mergedState) return [];
      return [
        sourceIconAttribute,
        ...mergedState.allHarmonizedAttributes.map((a) => a.metadata),
      ];
    }, [mergedState, sourceIconAttribute]);

    const visibleAttributesWithIcon = useMemo(() => {
      return [sourceIconAttribute, ...visibleAttributes];
    }, [sourceIconAttribute, visibleAttributes]);

    // Column drag-reorder does not go through changeVisibleColumns at all —
    // Answer.jsx's onColumnReorder calls onMoveColumn (dispatchProps.changeColumnPosition)
    // instead, a separate action carrying just (columnName, newPosition). Left
    // unhandled, the visibleAttributes memo above has no path back to that
    // reorder and silently discards it on every render, so the column snaps back
    // to its prior position. Mirror what WDK's own moveTableColumn reducer does:
    // splice the moved column into its new position within the currently visible
    // order, then store that as our own column state, the same way
    // handleChangeColumns does for add/remove.
    const handleMoveColumn = useCallback(
      (columnName: string, newPosition: number) => {
        const currentIndex = visibleAttributesWithIcon.findIndex(
          (attr) => attr.name === columnName
        );
        if (currentIndex < 0) return;

        const reordered = [...visibleAttributesWithIcon];
        const [moved] = reordered.splice(currentIndex, 1);
        reordered.splice(newPosition, 0, moved);

        setUserSelectedColumns(
          reordered.filter((attr) => attr.name !== '__source_icon__')
        );
      },
      [visibleAttributesWithIcon]
    );

    // Custom cell renderer to use correct recordClass for links
    const renderCellContent = useCallback(
      (cellProps: any) => {
        const { value, attribute, record, CellContent } = cellProps;

        // For primary_key, use the record's dataset_source to determine correct recordClass
        if (
          attribute.name === 'primary_key' &&
          datasetRecordClass &&
          userDatasetRecordClass
        ) {
          const recordClassToUse =
            (record as NormalizedRecord).dataset_source === 'dataset'
              ? datasetRecordClass
              : userDatasetRecordClass;

          return config.renderPrimaryKeyCellContent({
            value,
            attribute,
            record: record as NormalizedRecord,
            recordClass: recordClassToUse,
            CellContent,
          });
        }

        // For the synthetic source icon column, render the icon as a real
        // component rather than an HTML string baked into the record data.
        if (attribute.name === '__source_icon__') {
          const normalizedRecord = record as NormalizedRecord;
          return (
            <DatasetSourceIcon
              category={getDatasetCategory(toSourceInfo(normalizedRecord))}
            />
          );
        }

        // For all other attributes, use default rendering
        return <CellContent {...cellProps} />;
      },
      [datasetRecordClass, userDatasetRecordClass, toSourceInfo]
    );

    const sourceFilters = (
      <DatasetSourceFilters
        visibility={visibility}
        setVisibility={setVisibility}
        className="AllDatasets-SourceFilters"
      />
    );

    if (mergeError) {
      return (
        <div className="wdk-AnswerError" role="alert">
          <h3>Unable to display the merged datasets table</h3>
          <p>{mergeError}</p>
        </div>
      );
    }

    if (!mergedState) {
      return <Loading />;
    }

    return (
      <DefaultComponent
        {...props}
        renderCellContent={renderCellContent}
        descriptionSuffix={sourceFilters}
        dispatchProps={{
          ...props.dispatchProps,
          changeVisibleColumns: handleChangeColumns,
          changeColumnPosition: handleMoveColumn,
          loadAnswer: (
            searchName: string,
            recordClassName: string,
            opts: any
          ) => {
            // Map column keys to backend attribute names so the API call
            // succeeds. Sorting is handled client-side; the backend result
            // is ignored for ordering.
            const incomingSorting: Array<{
              attributeName: string;
              direction: string;
            }> = opts.displayInfo?.sorting || [];
            const backendSorting = incomingSorting.flatMap((s) => {
              const found = mergedState.allHarmonizedAttributes.find(
                (a) =>
                  a.metadata.name === s.attributeName ||
                  a.datasetAttrName === s.attributeName ||
                  a.userDatasetAttrName === s.attributeName
              );
              const attrName = found
                ? found.datasetAttrName ?? found.userDatasetAttrName
                : null;
              return attrName
                ? [
                    {
                      attributeName: attrName,
                      direction: s.direction.toUpperCase() as 'ASC' | 'DESC',
                    },
                  ]
                : [];
            });
            return props.dispatchProps.loadAnswer(searchName, recordClassName, {
              ...opts,
              displayInfo: {
                ...opts.displayInfo,
                sorting: backendSorting,
              },
            });
          },
          changeSorting: (
            sorting: Array<{ attributeName: string; direction: 'ASC' | 'DESC' }>
          ) => {
            setLocalSorting(
              sorting.map((s) => ({
                attributeName: s.attributeName,
                direction: s.direction.toUpperCase() as 'ASC' | 'DESC',
              }))
            );
            return props.dispatchProps.changeSorting(sorting);
          },
        }}
        stateProps={{
          ...props.stateProps,
          records: sortedRecords,
          // The filter field selector lists recordClass.attributes narrowed by
          // displayInfo.attributes, so give it the merged attributes (keyed by
          // the same ids as the normalized records).
          recordClass: {
            ...props.stateProps.recordClass,
            attributes: mergedState.allHarmonizedAttributes.map(
              (a) => a.metadata
            ),
          },
          allAttributes: allAttributesWithIcon,
          visibleAttributes: visibleAttributesWithIcon,
          displayInfo: {
            ...props.stateProps.displayInfo,
            attributes: mergedState.allHarmonizedAttributes.map(
              (a) => a.metadata.name
            ),
            sorting: localSorting,
          },
          meta: {
            ...props.stateProps.meta,
            totalCount: filteredRecords.length,
            responseCount: filteredRecords.length,
          },
        }}
      />
    );
  };
}

// Helper functions

/**
 * Determine default visible attributes by taking union of both question defaults.
 * 1. Get each question's defaultAttributes (native attribute names)
 * 2. Resolve to displayNames using record class metadata
 * 3. Union the displayName sets
 * 4. Result is used to set initial visible columns
 */
function getDefaultVisibleAttributes(
  datasetQuestion: Question,
  userDatasetQuestion: Question,
  datasetRecordClass: RecordClass,
  userDatasetRecordClass: RecordClass,
  harmonizedAttributes: HarmonizedAttribute[]
): string[] {
  // Build lookup maps: native name → displayName
  const datasetNameToDisplay = new Map<string, string>();
  datasetRecordClass.attributes.forEach((attr) => {
    datasetNameToDisplay.set(attr.name, attr.displayName);
  });

  const userDatasetNameToDisplay = new Map<string, string>();
  userDatasetRecordClass.attributes.forEach((attr) => {
    userDatasetNameToDisplay.set(attr.name, attr.displayName);
  });

  // Convert default attributes to displayNames
  const datasetDefaultDisplayNames = datasetQuestion.defaultAttributes
    .map((name) => datasetNameToDisplay.get(name))
    .filter((displayName): displayName is string => displayName !== undefined);

  const userDatasetDefaultDisplayNames = userDatasetQuestion.defaultAttributes
    .map((name) => userDatasetNameToDisplay.get(name))
    .filter((displayName): displayName is string => displayName !== undefined);

  // Union of displayNames
  const unionDisplayNames = Array.from(
    new Set([...datasetDefaultDisplayNames, ...userDatasetDefaultDisplayNames])
  );

  // Filter to only those that exist in harmonized attributes
  return unionDisplayNames.filter((displayName) =>
    harmonizedAttributes.some((attr) => attr.displayName === displayName)
  );
}

function harmonizeAttributes(
  datasetAttrs: AttributeField[],
  userDatasetAttrs: AttributeField[]
): HarmonizedAttribute[] {
  const map = new Map<string, HarmonizedAttribute>();

  const datasetFiltered = datasetAttrs.filter(
    (attr) => attr.isDisplayable || attr.name === 'primary_key'
  );
  const userDatasetFiltered = userDatasetAttrs.filter(
    (attr) => attr.isDisplayable || attr.name === 'primary_key'
  );

  datasetFiltered.forEach((attr) => {
    map.set(attr.displayName, {
      displayName: attr.displayName,
      datasetAttrName: attr.name,
      userDatasetAttrName: null,
      metadata: attr,
    });
  });

  userDatasetFiltered.forEach((attr) => {
    if (map.has(attr.displayName)) {
      const existing = map.get(attr.displayName)!;
      existing.userDatasetAttrName = attr.name;
    } else {
      map.set(attr.displayName, {
        displayName: attr.displayName,
        datasetAttrName: null,
        userDatasetAttrName: attr.name,
        metadata: attr,
      });
    }
  });

  return Array.from(map.values());
}

// Returns a copy of the given harmonized attributes whose metadata.name is
// set to a merged internal id: the dataset attribute name when there is one,
// otherwise the user dataset attribute name. Records are normalized/keyed by
// this id, so it matches the ids WDK's AnswerFilter puts in `filterAttributes`.
// (Columns are paired across the two record classes by displayName, but display
// names are for display only and must never be used as keys.)
// primary_key keeps the name 'primary_key' so WDK renders it as a link.
function withMergedIdAsKey(
  attrs: HarmonizedAttribute[]
): HarmonizedAttribute[] {
  return attrs.map((attr) => ({
    ...attr,
    metadata: {
      ...attr.metadata,
      name:
        attr.datasetAttrName === 'primary_key' ||
        attr.userDatasetAttrName === 'primary_key'
          ? 'primary_key'
          : (attr.datasetAttrName ?? attr.userDatasetAttrName)!,
    },
  }));
}

// Records are keyed by merged id (see withMergedIdAsKey), so two different
// columns must not share one. Fail loudly, naming the columns, rather than
// letting one silently overwrite the other in every row.
function assertUniqueMergedIds(attrs: HarmonizedAttribute[]): void {
  const byId = new Map<string, HarmonizedAttribute[]>();
  withMergedIdAsKey(attrs).forEach((attr) => {
    const id = attr.metadata.name;
    byId.set(id, [...(byId.get(id) ?? []), attr]);
  });
  const collisions = Array.from(byId.entries()).filter(
    ([, group]) => group.length > 1
  );
  if (collisions.length === 0) return;

  const details = collisions
    .map(
      ([id, group]) =>
        `internal name "${id}" is used by ${group
          .map((a) => `"${a.displayName}"`)
          .join(' and ')}`
    )
    .join('; ');
  throw new Error(
    `Dataset and user dataset attributes clash: ${details}. ` +
      `Columns are matched by display name, so attributes that share an ` +
      `internal name must also share a display name. Rename one of them in ` +
      `the dataset or userdataset record class.`
  );
}

function normalizeRecords(
  records: RecordInstance[],
  harmonizedAttrs: HarmonizedAttribute[],
  sourceType: 'dataset' | 'userdataset'
): NormalizedRecord[] {
  return records.map((record) => {
    const normalizedAttributes: Record<string, any> = {};

    harmonizedAttrs.forEach((attr) => {
      const sourceAttrName =
        sourceType === 'dataset'
          ? attr.datasetAttrName
          : attr.userDatasetAttrName;

      // Use metadata.name (the merged internal id) as the key
      const targetKey = attr.metadata.name;

      // If this record type doesn't have this attribute, set to null
      if (!sourceAttrName) {
        normalizedAttributes[targetKey] = null;
        return;
      }

      // Get the value from the record (may be null/undefined)
      const value = record.attributes[sourceAttrName];

      normalizedAttributes[targetKey] = value ?? null;
    });

    // For UserDatasets, extract is_public attribute
    const isPublic =
      sourceType === 'userdataset'
        ? record.attributes.is_public === 'Public'
        : undefined;

    // Read straight off the raw record: this attribute drives the source
    // category even when its column is hidden, so it is not necessarily
    // present in the harmonized/normalized attribute set.
    const ownerIsVeupathdbCurator =
      sourceType === 'userdataset'
        ? parseYesNo(record.attributes.owner_is_veupathdb_curator)
        : undefined;

    return {
      ...record,
      attributes: normalizedAttributes,
      dataset_source: sourceType,
      is_public: isPublic,
      owner_is_veupathdb_curator: ownerIsVeupathdbCurator,
      // Override recordClassName so links point to correct record type
      recordClassName: sourceType === 'dataset' ? 'dataset' : 'userdataset',
    };
  });
}
