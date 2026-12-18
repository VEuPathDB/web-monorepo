import { Mesa, MesaState } from '@veupathdb/coreui/lib/components/Mesa';
import { MesaColumn, MesaStateProps } from '@veupathdb/coreui/lib/components/Mesa/types';
import { DatasetId, FileIndex, FileInfo, VdiClient } from '@veupathdb/vdi-client';
import Icon from '@veupathdb/wdk-client/lib/Components/Icon/IconAlt';
import { isEmpty } from 'lodash';
import React, { CSSProperties, ReactElement, ReactNode, useMemo } from 'react';
import { DownloadButton } from 'ud-common/components/file-table/DownloadButton';
import { formatFileSize, ifNotEmpty } from 'ud-utils';
import { Nullable, Optional } from 'ud-utils/types';

import './DatasetFileTable.scss';

type ZipFileRow = FileInfo & { readonly download: ReactNode };

export type Props = {
  readonly showHeader?: boolean;
  readonly datasetFiles: FileIndex;
  readonly datasetId: DatasetId;
  readonly vdi: VdiClient;
};

const DETAILS_STYLE: CSSProperties = {
  margin: '1em 0 0 0.25em',
};

const FILE_LIST_STYLE: CSSProperties = {
  margin: '0.25em 0 0 0',
  lineHeight: '1.5em',
  padding: '0 0 0 2em',
};

const HEADER_STYLE: CSSProperties = {
  padding: 0,
  fontSize: '1.3em',
  marginTop: '1.1em',
  marginBottom: '0.5em',
};

const ICON_STYLE: CSSProperties = {
  color: '#0B5EA1',
  marginRight: '10px',
};


export const DatasetFileTable = ({
  showHeader = true,
  datasetFiles: { datasetProperties, documents, upload },
  datasetId,
  vdi,
}: Props): Nullable<ReactElement> => {
  const uploadZipFileState: MesaStateProps<ZipFileRow> = useMemo(
    () => MesaState.create({
      columns: getFileTableColumns('upload', datasetId, upload, vdi),
      rows: [{ fileName: 'upload.zip', fileSize: upload?.zipSize }],
    }),
    [datasetId, upload, vdi],
  );

  const documentsFileState = useMemo(
    () => !isEmpty(documents)
      ? MesaState.create({
        columns: getFileTableColumns('documents', datasetId, documents, vdi),
        rows: documents!,
      })
      : null,
    [datasetId, documents, vdi],
  );

  const datasetPropertiesFileState = useMemo(
    () => ifNotEmpty(
      datasetProperties,
      it => MesaState.create({
        columns: getFileTableColumns(
          'datasetProperties',
          datasetId,
          datasetProperties,
          vdi,
        ),
        rows: it,
      }),
    ),
    [datasetProperties, datasetId, vdi],
  );

  // No need for this section if there are no data files at all
  // (e.g. upload failure)
  if (upload == null) {
    return null;
  }

  return (
    <section id="dataset-files">
      {showHeader && (
        <h2 style={{ padding: 0, fontSize: '1.65em', color: 'black' }}>
          Dataset Files
        </h2>
      )}
      <h3 style={HEADER_STYLE}>
        <Icon fa="files-o" style={ICON_STYLE} />
        Uploaded data files
      </h3>
      <div className="UserDatasetFiles-MesaWrapper">
        <Mesa state={uploadZipFileState} />
      </div>
      {documentsFileState && (
        <>
          <h3 style={HEADER_STYLE}>
            <Icon fa="file-text-o" style={ICON_STYLE} />
            Uploaded documentation files
          </h3>
          <div className="UserDatasetFiles-MesaWrapper">
            <Mesa state={documentsFileState} />
          </div>
        </>
      )}
      {datasetPropertiesFileState && (
        <>
          <h3 style={HEADER_STYLE}>
            <Icon fa="list-alt" style={ICON_STYLE} />
            Uploaded annotation files
          </h3>
          <div className="UserDatasetFiles-MesaWrapper">
            <Mesa state={datasetPropertiesFileState} />
          </div>
        </>
      )}
    </section>
  );
};

const getFileTableColumns = <K extends keyof FileIndex, V extends FileIndex[K] & object>(
  fileType: K,
  datasetId: DatasetId,
  datasetFile: Optional<V>,
  vdi: VdiClient,
): Array<MesaColumn<ZipFileRow>> => {
  const fileListElement = fileType === 'upload' && datasetFile && 'contents' in datasetFile
    ? ifNotEmpty(
      datasetFile.contents,
      files => (
        <details style={DETAILS_STYLE}>
          <summary>List of uploaded files:</summary>
          <ol style={FILE_LIST_STYLE}>
            {files.map(({ fileName, fileSize }, index) => (
              <li key={index}>
                {fileName} <span>({formatFileSize(fileSize)})</span>
              </li>
            ))}
          </ol>
        </details>
      ),
    )
    : undefined;

  const enableDownload = true;

  return [
    {
      key: 'fileName',
      name: 'File Name',
      renderCell: ({ row: { fileName } }) => (
        <>
          <code>{fileName}</code>
          {fileListElement}
        </>
      ),
    },
    {
      key: 'fileSize',
      name: 'File Size',
      renderCell: ({ row: { fileSize } }) => formatFileSize(fileSize),
    },
    {
      key: 'download',
      name: 'Download',
      width: '130px',
      headingStyle: { textAlign: 'center' },
      renderCell: ({ row: { fileName } }) => (
        <DownloadButton
          datasetId={datasetId}
          enableDownload={enableDownload}
          fileName={fileName}
          fileType={fileType}
          vdi={vdi}
        />
      ),
    },
  ] as Array<MesaColumn<ZipFileRow>>;
};
