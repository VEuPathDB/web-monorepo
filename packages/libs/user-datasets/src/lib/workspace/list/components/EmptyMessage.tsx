import React, { ReactElement } from 'react';
import { DataNoun } from '../../../Common/Configuration';
import { Runnable } from '../../../Utils';
import { TableRow } from '../table';
import NoDatasetsMessage from '../../../Components/NoDatasetsMessage';
import { useUserDatasetRouterContext } from '../../../Controllers/UserDatasetRouterContext';

export type Props = {
  readonly allDatasets: ReadonlyArray<TableRow>;
  readonly dataNoun: DataNoun;
  readonly projectName: string;
  readonly hasDirectUpload: boolean;

  readonly filterByProject: boolean;
  readonly disableFilterByProject: Runnable;

  readonly searchText: string;
  readonly clearSearchText: Runnable;
};

export const EmptyMessage = ({
  allDatasets,
  clearSearchText,
  dataNoun,
  filterByProject,
  disableFilterByProject,
  projectName,
  searchText,
  hasDirectUpload,
}: Props): ReactElement => {
  const { baseUrl, helpRoute } = useUserDatasetRouterContext();

  if (allDatasets.length === 0) {
    return (
      <p style={{ textAlign: 'center' }}>
        This page is empty because you do not have any{' '}
        {dataNoun.plural.toLowerCase()}.
      </p>
    );
  }

  if (filterByProject) {
    return (
      <>
        <p>
          You have no <b>{projectName}</b> datasets.
        </p>
        <br />
        <button type="button" className="btn btn-info" onClick={disableFilterByProject}>
          Show All User {dataNoun.plural}
        </button>
      </>
    );
  }

  if (searchText.length > 0) {
    return (
      <>
        <p>Your search returned no results.</p>
        <br />
        <button type="button" className="btn" onClick={clearSearchText}>
          Clear Search Query
        </button>
      </>
    );
  }

  return (
    <NoDatasetsMessage
      baseUrl={baseUrl}
      hasDirectUpload={hasDirectUpload}
      helpRoute={helpRoute}
    />
  );
};
