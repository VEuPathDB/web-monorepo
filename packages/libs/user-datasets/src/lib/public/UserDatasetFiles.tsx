import { DatasetId, FileIndex, isVdiError } from '@veupathdb/vdi-client';
import { Loading } from '@veupathdb/wdk-client/lib/Components';
import React, { useEffect, useState } from 'react';
import { DatasetFileTable } from 'ud-common/components/file-table';
import { ifPresent } from 'ud-utils';
import { useVdiClient } from '../common/hooks';

export type Props = {
  readonly datasetId: DatasetId;
  readonly showHeader?: boolean;
};

export const UserDatasetFiles = ({
  datasetId,
  showHeader = true,
}: Props) => {
  const vdi = useVdiClient();

  const [datasetFiles, setDatasetFiles] = useState<FileIndex>();
  const [error, setError] = useState<string>();

  useEffect(
    () => ifPresent(vdi, it => {
      if (datasetFiles == null)
        it.getDatasetFiles(datasetId)
          .then((res) =>
            isVdiError(res)
              ? setError(res.message ?? res.status)
              : setDatasetFiles(res)
          )
          .catch((_) =>
            setError('Failed to load dataset files. Please try again later.')
          );
    }),
    [datasetId, vdi, datasetFiles],
  );

  // If VDI is not configured, render nothing
  if (!vdi) {
    return null;
  }

  if (!datasetFiles) {
    return (
      <div>
        {showHeader && (
          <h2 style={{ padding: 0, fontSize: '1.65em', color: 'black' }}>
            Dataset Files
          </h2>
        )}
        <Loading />
      </div>
    );
  }

  // Show error state
  if (error) {
    return (
      <div>
        {showHeader && (
          <h2 style={{ padding: 0, fontSize: '1.65em', color: 'black' }}>
            Dataset Files
          </h2>
        )}
        <div className="error-message">
          <p>{error}</p>
        </div>
      </div>
    );
  }

  return (
    <DatasetFileTable
      datasetId={datasetId}
      datasetFiles={datasetFiles}
      vdi={vdi}
    />
  );
};
