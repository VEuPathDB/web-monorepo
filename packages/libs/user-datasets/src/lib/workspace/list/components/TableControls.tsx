import { SearchBox } from '@veupathdb/coreui';
import { User } from '@veupathdb/wdk-client/lib/Utils/WdkUser';
import React, { ReactElement, useMemo } from 'react';
import { useUserDatasetRouterContext } from '../../../Controllers/UserDatasetRouterContext';
import { Consumer, Runnable } from '../../../util';
import { TableRow } from '../table';
import { ProjectToggle } from './ProjectToggle';
import { QuotaUsage } from './QuotaUsage';
import { RowCountHints } from './RowCountHints';
import { SharingModal } from './SharingModal';

export type Props = {
  readonly closeSharingModal: Runnable;
  readonly datasets: ReadonlyArray<TableRow>;
  readonly deselectRow: Consumer<TableRow>;
  readonly filterByProject: boolean;
  readonly filteredDatasets: ReadonlyArray<TableRow>;
  readonly isSharingModalOpen: boolean;
  readonly offerProjectToggle: boolean;
  readonly projectName: string;
  readonly searchText: string;
  readonly selectedDatasets: ReadonlyArray<TableRow>;
  readonly setFilterByProject: Consumer<boolean>;
  readonly setSearchText: Consumer<string>;
  readonly user: User;
};

export const TableControls = ({
  isSharingModalOpen,
  closeSharingModal,
  filterByProject,
  setFilterByProject,
  datasets,
  deselectRow,
  filteredDatasets,
  offerProjectToggle,
  projectName,
  selectedDatasets,
  user,
  searchText,
  setSearchText,
}: Props): ReactElement => {
  const {
    dataNoun,
    vdiMetadata: { serviceInfo: vdiConfig },
  } = useUserDatasetRouterContext();

  const stack: Array<ReactElement> = [];

  const totalDataSize = useMemo(() => calcDataSize(datasets), [datasets]);

  if (datasets.length === 0) {
    return <div className="stack"></div>;
  }

  if (isSharingModalOpen && selectedDatasets.length > 0) {
    stack.push(
      <SharingModal
        closeSharingModal={closeSharingModal}
        dataNoun={dataNoun}
        onDeselectRow={deselectRow}
        selectedDatasets={selectedDatasets}
        user={user}
      />
    );
  }

  stack.push(
    <SearchBox
      placeholderText={'Search ' + dataNoun.plural}
      searchTerm={searchText}
      onSearchTermChange={setSearchText}
    />
  );

  stack.push(
    <RowCountHints
      totalRowCount={datasets.length}
      filteredRowCount={filteredDatasets.length}
      dataNoun={dataNoun}
    />
  );

  if (offerProjectToggle) {
    stack.push(
      <ProjectToggle
        dataNoun={dataNoun}
        projectName={projectName}
        filterByProject={filterByProject}
        setFilterByProject={setFilterByProject}
      />
    );
  }

  stack.push(
    <QuotaUsage
      totalDataSize={totalDataSize}
      userQuotaSize={vdiConfig.api.userMaxStorageSize}
    />
  );

  return <div className="stack">{stack}</div>;
};

const calcDataSize = (datasets: ReadonlyArray<TableRow>): number => {
  let size = 0;

  for (const dataset of datasets) if (dataset.isOwned) size += dataset.size;

  return size;
};
