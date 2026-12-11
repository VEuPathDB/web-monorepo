import Mesa from '@veupathdb/coreui/lib/components/Mesa';
import {
  MesaColumn,
  MesaSortObject,
  MesaStateProps,
} from '@veupathdb/coreui/lib/components/Mesa/types';
import { projectIdToDisplayName } from '@veupathdb/wdk-client/lib/Utils/ProjectConstants';
import React, {
  ReactElement,
  useCallback,
  useEffect,
  useMemo,
  useState,
} from 'react';
import { useDispatch } from 'react-redux';
import { DeleteButton } from '../../common/components/DeleteButton';
import { ThemedGrantAccessButton } from '../../common/components/ThemedGrantAccessButton';
import { projectId } from '../../config';
import { useUserDatasetRouterContext } from '../../Controllers/UserDatasetRouterContext';
import { useCurrentUser } from '../../Hooks/global-state';
import { BiConsumer, Consumer, Predicate, Runnable } from '../../util';
import { RequestStatus } from '../../util/vdi';
import { useToggle } from '../../public';
import { fetchDatasetList, updateProjectFilter } from './actions';
import { EmptyMessage } from './components/EmptyMessage';
import { TableControls } from './components/TableControls';
import { useFetchState, useFilterByProjectPref } from './hooks';
import {
  filterRows,
  makeColumns,
  makeRowGenerator,
  removeDatasets,
  sortRows,
  TableRow,
} from './table';

type Column = MesaColumn<TableRow>;
type SortObject = MesaSortObject<keyof TableRow>;
type SortDirection = MesaSortObject['direction'];

export type Props = {
  readonly hasDirectUpload: boolean;
};

export const DatasetList = ({ hasDirectUpload }: Props): ReactElement => {
  const dispatch = useDispatch();

  const {
    baseUrl,
    enablePublicUserDatasets: isCommunityEnabled,
    vdiMetadata: { serviceInfo: vdiConfig },
    dataNoun,
  } = useUserDatasetRouterContext();

  const projectName = projectIdToDisplayName(projectId) ?? projectId;

  const user = useCurrentUser()!;
  const fetchStatus = useFetchState();

  const rows = useMemo<Array<TableRow>>(
    () =>
      fetchStatus.status === RequestStatus.Success && user != null
        ? Array.from(
            makeRowGenerator(user.id, fetchStatus.result, isCommunityEnabled)
          )
        : [],
    [fetchStatus, user, isCommunityEnabled]
  );

  // Test if there are any datasets for other projects then show a toggle that
  // will enable filtering of rows to only the current project.
  const offerProjectToggle = useMemo(
    () =>
      rows.some(({ installTargets }) =>
        installTargets.some((it) => it !== projectId)
      ),
    [rows]
  );

  const [searchText, setSearchText] = useState('');
  const [sorting, setSorting] = useState<SortObject>();
  const [selectedRows, setSelectedRows] = useState<ReadonlyArray<TableRow>>([]);

  const filterByProject = useFilterByProjectPref();

  const filteredRows = useMemo<Array<TableRow>>(
    () =>
      sortRows(
        sorting,
        searchText.length > 0 ? filterRows(searchText, rows) : rows
      ),
    [rows, searchText, sorting]
  );

  const [isSharingModalOpen, openSharingModal, closeSharingModal] = useToggle();

  const onSort = useCallback<BiConsumer<Column, SortDirection>>(
    ({ key: columnKey }, direction) => setSorting({ columnKey, direction }),
    [setSorting]
  );

  const onRowSelect = useCallback<Consumer<TableRow>>(
    (row) => setSelectedRows([...selectedRows, row]),
    [selectedRows, setSelectedRows]
  );

  const onRowDeselect = useCallback<Consumer<TableRow>>(
    (row) => setSelectedRows(selectedRows.filter((it) => it !== row)),
    [selectedRows, setSelectedRows]
  );

  const onMultipleRowSelect = useCallback<Consumer<ReadonlyArray<TableRow>>>(
    (rows) => {
      const newSelection = new Set(selectedRows);
      rows.forEach((it) => newSelection.add(it));
      setSelectedRows(Array.from(newSelection));
    },
    [selectedRows, setSelectedRows]
  );

  const onMultipleRowDeselect = useCallback<Consumer<ReadonlyArray<TableRow>>>(
    (rows) => {
      const newSelection = new Set(selectedRows);
      rows.forEach((it) => newSelection.delete(it));
      setSelectedRows(Array.from(newSelection));
    },
    [selectedRows, setSelectedRows]
  );

  const isRowSelected = useCallback<Predicate<TableRow>>(
    (row) => selectedRows.includes(row),
    [selectedRows]
  );

  const clearSearchText = useCallback<Runnable>(
    () => setSearchText(''),
    [setSearchText]
  );

  const setFilterByProject = useCallback<Consumer<boolean>>(
    (value) => {
      dispatch(updateProjectFilter(value));
    },
    [dispatch]
  );

  const disableFilterByProject = useCallback<Runnable>(() => {
    dispatch(updateProjectFilter(false));
  }, [dispatch]);

  const runDelete = useCallback(
    () => removeDatasets(selectedRows, dispatch, dataNoun, user.id),
    [selectedRows, dispatch, dataNoun, user.id]
  );

  useEffect(() => {
    fetchDatasetList(filterByProject ? projectId : undefined);
  }, [filterByProject]);

  const tableState: MesaStateProps<TableRow> = {
    rows,
    filteredRows,
    columns: makeColumns(
      baseUrl,
      dispatch,
      isCommunityEnabled,
      vdiConfig,
      dataNoun
    ),
    uiState: {
      sort: sorting,
    },
    eventHandlers: {
      onSort,
      onRowSelect,
      onRowDeselect,
      onMultipleRowSelect,
      onMultipleRowDeselect,
    },
    options: {
      isRowSelected,
      renderEmptyState: () => (
        <EmptyMessage
          allDatasets={rows}
          dataNoun={dataNoun}
          projectName={projectName}
          filterByProject={filterByProject}
          disableFilterByProject={disableFilterByProject}
          searchText={searchText}
          clearSearchText={clearSearchText}
          hasDirectUpload={hasDirectUpload}
        />
      ),
    },
    actions: [
      {
        element: (
          <ThemedGrantAccessButton
            buttonText="Manage individual access"
            onPress={openSharingModal}
            communityDatasetsEnabled={false}
          />
        ),
        selectionRequired: true,
      },
      {
        element: <DeleteButton buttonText="Delete" onPress={runDelete} />,
        selectionRequired: true,
      },
    ],
  };

  return (
    <div className="UserDatasetList">
      <Mesa state={tableState}>
        <TableControls
          projectName={projectName}
          user={user}
          datasets={rows}
          filteredDatasets={filteredRows}
          selectedDatasets={selectedRows}
          deselectRow={onRowDeselect}
          filterByProject={filterByProject}
          setFilterByProject={setFilterByProject}
          searchText={searchText}
          setSearchText={setSearchText}
          isSharingModalOpen={isSharingModalOpen}
          closeSharingModal={closeSharingModal}
          offerProjectToggle={offerProjectToggle}
        />
      </Mesa>
    </div>
  );
};
