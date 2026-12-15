import { DatasetId, VdiClient } from '@veupathdb/vdi-client';
import Icon from '@veupathdb/wdk-client/lib/Components/Icon/IconAlt';
import React, { MouseEventHandler, useCallback } from 'react';
import { FileType } from 'ud-common/components/file-table/DatasetFileTable';

type DownloadButtonProps = {
  readonly datasetId: DatasetId;
  readonly enableDownload: boolean;
  readonly fileName: string;
  readonly fileType: FileType;
  readonly vdi: VdiClient;
};

export const DownloadButton = ({
  datasetId,
  enableDownload,
  fileName,
  fileType,
  vdi,
}: DownloadButtonProps) => {
  const onClick: MouseEventHandler<HTMLButtonElement> = useCallback(
    (e) => {
      e.preventDefault();
      switch (fileType) {
        case 'upload':
          return vdi.getDatasetUploadFile(datasetId);
        case 'documents':
          return vdi.getDatasetDocument(datasetId, fileName);
        case 'datasetProperties':
          return vdi.getVariablePropertiesFile(datasetId, fileName);
      }
    },
    [datasetId, fileType, fileName, vdi]
  );

  const title = enableDownload
    ? 'Download this file'
    : 'This download is unavailable. Please contact us if this problem persists.';

  return (
    <button
      className="btn btn-info"
      disabled={!enableDownload}
      title={title}
      onClick={onClick}
    >
      <Icon fa="save" className="left-side" /> Download
    </button>
  );
};