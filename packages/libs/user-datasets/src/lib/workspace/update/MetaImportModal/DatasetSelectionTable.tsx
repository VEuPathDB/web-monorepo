import * as mesa from '@veupathdb/coreui/lib/components/Mesa/types';
import { MesaSortObject } from '@veupathdb/coreui/lib/components/Mesa/types';
import Mesa from '@veupathdb/coreui/lib/components/Mesa/Ui/Mesa';
import { DatasetId, ListEntryShareUser } from '@veupathdb/vdi-client';
import { projectIdToDisplayName } from '@veupathdb/wdk-client/lib/Utils/ProjectConstants';
import { orderBy, partialRight } from 'lodash';
import React, { ReactElement, ReactNode, useEffect, useState } from 'react';
import { projectId } from '../../../config';
import {
  Consumer,
  Func,
  ifDefined,
  isNonEmpty,
  Possible,
  Thruple,
} from '../../../util';
import { Datasets } from '../../../vdi/utils';
import { useWorkspaceContext } from '../../WorkspaceContext';
import {
  DatasetSelectionListEntry,
  DatasetSelectionListEntry as Dataset,
} from './DatasetSelectionModalController';

// FIXME: help text values are to be shared with all tables having these columns
const DatasetColumns = {
  DatasetName: ['name', 'Dataset Name', ''],
  DatasetID: [
    'datasetId',
    'VEuPathDB ID',
    'A stable, unique identifier assigned by VEuPathDB and that be used to' +
      ' reference or cite this dataset.',
  ],
  Summary: ['summary', 'Summary', 'A short description of the dataset.'],
  Category: [
    'type',
    'Category',
    'Dataset classification, according to the biological characteristics and' +
      ' structure of the data it contains.',
  ],
  Project: [
    'installTargets',
    'VEuPathDB Project',
    'VEuPathDB component website (ex: PlasmoDB, FungiDB, ToxoDB, etc.) where' +
      ' the dataset was integrated.',
  ],
  Uploader: [
    'owner',
    'Uploaded By',
    'The person or organization who uploaded this dataset through the User' +
      ' Datasets workflow.',
  ],
  Shares: [
    'shares',
    'Shared With',
    'Names of collaborators the owner has explicitly invited to discover,' +
      ' explore, and download this dataset.',
  ],
  Visibility: [
    'visibility',
    'Visibility',
    'Public datasets can be discovered and explored by the research community.' +
      ' Private datasets can only be discovered and explored by the uploader' +
      ' and collaborators the uploader has explicitly invited.',
  ],
  Version: [
    'created',
    'Date & Version',
    'The date and version of the dataset as it currently appears.',
  ],
} as const;

export interface MetadataImportTableProps {
  readonly datasets: ReadonlyArray<Dataset>;

  readonly selection: Possible<DatasetId>;
  readonly setSelection: Consumer<Possible<DatasetId>>;
}

type TableColumn<K extends keyof Dataset> = mesa.MesaColumn<
  Dataset,
  K,
  Dataset[K]
>;

type TableCellProps = mesa.CellProps<Dataset>;

interface TableRowProps {
  readonly row: Dataset;
  readonly index: number;
}

export const DatasetSelectionTable = (
  props: MetadataImportTableProps
): ReactElement => {
  const {
    user: { id: userId },
    workspaceConfig: { communityDatasetsEnabled },
  } = useWorkspaceContext();

  const [filterString, setFilterString] = useState<string>();
  const [filteredDatasets, setFilteredDatasets] = useState(props.datasets);
  const [onlyMyDatasets, setOnlyMyDatasets] = useState(false);
  const [onlyThisSite, setOnlyThisSite] = useState(false);
  const [sortBy, setSortBy] = useState<MesaSortObject<keyof Dataset>>({
    columnKey: 'created',
    direction: 'desc',
  });

  useEffect(() => {
    let filtered = filterDatasets(props.datasets, {
      query: filterString,
      excludePublic: onlyMyDatasets,
      excludeOtherSites: onlyThisSite,
      userId,
    });

    filtered = sortDatasets(filtered, sortBy);

    setFilteredDatasets(filtered);
  }, [
    filterString,
    onlyMyDatasets,
    onlyThisSite,
    sortBy,
    userId,
    props.datasets,
  ]);

  return (
    <Mesa
      state={{
        rows: props.datasets as Array<DatasetSelectionListEntry>,
        filteredRows: filteredDatasets as Array<DatasetSelectionListEntry>,
        columns: makeTableColumns(userId, communityDatasetsEnabled),
        uiState: {
          searchQuery: filterString ?? '',
          sort: sortBy,
        },
        options: {
          editableColumns: false,
          toolbar: true,
          hideSelectAll: true,
          getRowId: (row) => row.datasetId,
          isRowSelected: (row) => row.datasetId === props.selection,
        },
        eventHandlers: {
          onRowSelect: (it) => props.setSelection(it.datasetId),
          onRowDeselect: (_) => props.setSelection(undefined),
          onSearch: setFilterString,
          onSort: ({ key: columnKey }, direction) =>
            setSortBy({ columnKey, direction }),
        },
        actions: [
          { element: onlyMyDatasetsToggle(onlyMyDatasets, setOnlyMyDatasets) },
          { element: onlyThisSiteToggle(onlyThisSite, setOnlyThisSite) },
        ],
      }}
    >
      {
        // Bizarrely, the Mesa component's `children` property is used as either
        // the toolbar or action bar content depending on undocumented
        // combinations of options and handlers above.
        //
        // In this case, the toolbar is enabled which will lead to the row-count
        // element being shown as part of the toolbar and not the action bar.
        rowCounts(props.datasets.length, filteredDatasets.length)
      }
    </Mesa>
  );
};

// region Columns

const makeTableColumns = (
  userId: number,
  communityEnabled: boolean
): Array<TableColumn<any>> => {
  const columns: TableColumn<any>[] = [
    column(DatasetColumns.DatasetName, true),
    column(DatasetColumns.DatasetID, false),
    column(DatasetColumns.Summary, false),
    column(DatasetColumns.Category, true, ({ row }) => row.type.category),
    column(DatasetColumns.Project, true, renderProjects),
    column(DatasetColumns.Uploader, true, partialRight(renderUploader, userId)),
    column(DatasetColumns.Shares, false, partialRight(renderShares, userId)),
  ];

  if (communityEnabled) {
    columns.push(column(DatasetColumns.Visibility, true, renderVisibility));
  }

  columns.push(column(DatasetColumns.Version, true, renderVersion));

  return columns;
};

const column = <K extends keyof Dataset>(
  [key, name, helpText]: Thruple<K, string, string>,
  sortable: boolean,
  renderCell: Func<TableCellProps, ReactNode> = defaultColumn(key),
  getValue?: Func<TableRowProps, Dataset[K]>
): mesa.MesaColumn<Dataset, K, Dataset[K]> => ({
  key,
  name,
  helpText,
  sortable,
  renderCell,
  getValue,
  className: key,
});

const defaultColumn =
  (key: keyof Dataset): Func<TableCellProps, string> =>
  ({ row }) =>
    String(row[key]);

const renderProjects = ({ row }: TableCellProps): string =>
  row.installTargets.map(projectIdToDisplayName).join(', ');

const renderUploader = ({ row }: TableCellProps, userId: number): ReactNode =>
  row.owner.userId === userId ? (
    <span className="faded">Me</span>
  ) : (
    <span>{Datasets.userFullName(row.owner)}</span>
  );

const renderShares = ({ row }: TableCellProps, userId: number): ReactNode => {
  if (row.owner.userId !== userId && !row.isCommunity) {
    return 'Me';
  }

  return isNonEmpty(row.shares) ? (
    row.shares.map(Datasets.userFullName).join(', ')
  ) : (
    <span className="faded">N/A</span>
  );
};

const renderVisibility = ({ row: { visibility } }: TableCellProps): string =>
  visibility === 'public' ? 'Public' : 'Private';

const VersionPattern = /^\w+\.(\d+)$/;
function renderVersion({ row }: TableCellProps): string {
  let version = '1';

  const idMatch = VersionPattern.exec(row.datasetId);
  if (Array.isArray(idMatch) && idMatch.length === 2) {
    version = idMatch[1];
  }

  return `${row.created.substring(0, 10)}, v${version}`;
}

// endregion Columns

// region Sorting

const sortDatasets = (
  rows: ReadonlyArray<Dataset>,
  by: MesaSortObject<keyof Dataset>
): Array<Dataset> => {
  const valueFn: Func<Dataset, any> = (row) => {
    switch (by.columnKey) {
      case 'type':
        return row.type.category;
      case 'installTargets':
        return row.installTargets.join(' ');
      case 'owner':
        return (row.owner.firstName + ' ' + row.owner.lastName).toLowerCase();
      default:
        return row[by.columnKey];
    }
  };

  return orderBy(rows, valueFn, by.direction);
};

// endregion Sorting

// region Toolbar

interface FilterOptions {
  readonly query: Possible<string>;
  readonly excludePublic: boolean;
  readonly excludeOtherSites: boolean;
  readonly userId: number;
}

const filterDatasets = (
  datasets: ReadonlyArray<Dataset>,
  filters: FilterOptions
): Array<Dataset> => {
  const out: Array<Dataset> = [];

  for (const dataset of datasets) {
    // If we have a query string, but that query string does not match the
    // dataset row, then exclude the dataset.
    if (filters.query && !matchesQuery(dataset, filters.query)) {
      continue;
    }

    // If we are excluding other sites, and the dataset does not target the
    // current site, then exclude the dataset.
    if (filters.excludeOtherSites) {
      if (!dataset.installTargets.includes(projectId)) {
        continue;
      }
    }

    // If we are excluding datasets that are only available because they are
    // public, AND the dataset is public, AND the dataset is not otherwise
    // visible to the user, then exclude the dataset.
    if (filters.excludePublic && dataset.visibility === 'public') {
      if (!isAlwaysVisibleTo(dataset, filters.userId)) {
        continue;
      }
    }

    out.push(dataset);
  }

  return out;
};

function matchesQuery(dataset: Dataset, query: string): boolean {
  query = query.toLowerCase();
  return (
    dataset.datasetId.toLowerCase().indexOf(query) > -1 ||
    dataset.name.toLowerCase().indexOf(query) > -1 ||
    dataset.summary.toLowerCase().indexOf(query) > -1 ||
    dataset.type.category.toLowerCase().indexOf(query) > -1 ||
    (dataset.owner.firstName?.toLowerCase()?.indexOf(query) ?? -1) > -1 ||
    (dataset.owner.lastName?.toLowerCase()?.indexOf(query) ?? -1) > -1 ||
    dataset.installTargets.some((it) => it.toLowerCase().indexOf(query) > -1) ||
    dataset.shares?.some((it) => userMatchesQuery(it, query)) === true ||
    dataset.visibility.toLowerCase().indexOf(query) > -1 ||
    dataset.created.indexOf(query) > -1
  );
}

const userMatchesQuery = (user: ListEntryShareUser, query: string): boolean =>
  user.firstName.toLowerCase().indexOf(query) > -1 ||
  user.lastName.toLowerCase().indexOf(query) > -1;

const isAlwaysVisibleTo = (dataset: Dataset, userId: number): boolean =>
  dataset.owner.userId === userId || !dataset.isCommunity;

const rowCounts = (total: number, current: number): ReactElement => (
  <span className="row-count">
    Showing {current} of {total} datasets
  </span>
);

const onlyMyDatasetsToggle = (
  value: boolean,
  setValue: Consumer<boolean>
): ReactElement => (
  <>
    <input
      id="meta-import-modal-omdt"
      type="checkbox"
      checked={value}
      onChange={(e) => ifDefined(e.target?.checked, setValue)}
    />{' '}
    <label htmlFor="meta-import-modal-omdt">
      Only show datasets owned by or shared with me
    </label>
  </>
);

const onlyThisSiteToggle = (value: boolean, setValue: Consumer<boolean>) => (
  <>
    <input
      id="meta-import-modal-otst"
      type="checkbox"
      checked={value}
      onChange={(e) => ifDefined(e.target?.checked, setValue)}
    />{' '}
    <label htmlFor="meta-import-modal-otst">
      Only show datasets uploaded to{' '}
      <strong>{projectIdToDisplayName(projectId) ?? projectId}</strong>
    </label>
  </>
);

// endregion Toolbar
