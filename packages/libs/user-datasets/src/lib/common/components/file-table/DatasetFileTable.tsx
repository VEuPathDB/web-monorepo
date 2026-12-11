import { Mesa, MesaState } from '@veupathdb/coreui/lib/components/Mesa';
import {
  MesaColumn,
  MesaStateProps,
} from '@veupathdb/coreui/lib/components/Mesa/types';
import {
  DatasetId,
  FileIndex,
  FileInfo,
  isVdiError,
  VdiClient,
} from '@veupathdb/vdi-client';
import { Loading } from '@veupathdb/wdk-client/lib/Components';
import Icon from '@veupathdb/wdk-client/lib/Components/Icon/IconAlt';
import { isEmpty } from 'lodash';
import React, {
  CSSProperties,
  MouseEventHandler,
  ReactNode,
  useEffect,
  useState,
} from 'react';
import { formatFileSize, ifNotEmpty } from '../../../util';
import { useWorkspaceContext } from '../../../workspace/WorkspaceContext';
import './DatasetFileTable.scss';

export type FileType = 'upload' | 'install' | 'documents' | 'datasetProperties';

type ZipFileRow = FileInfo & { readonly download: ReactNode };

export type Props = {
  readonly datasetId: string;
  readonly showHeader?: boolean;

  readonly datasetFiles?: FileIndex;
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

const ICON_STYLE: CSSProperties = { color: '#0B5EA1', marginRight: '10px' };

export const DatasetFileTable = (props: Props) => {
  const { datasetId, showHeader = true } = props;

  const {
    vdi: { client: vdi },
  } = useWorkspaceContext();

  const [datasetFiles, setDatasetFiles] = useState(props.datasetFiles);
  const [error, setError] = useState<string>();

  useEffect(() => {
    if (datasetFiles == null)
      vdi
        .getDatasetFiles(datasetId)
        .then((res) =>
          isVdiError(res)
            ? setError(res.message ?? res.status)
            : setDatasetFiles(res)
        )
        .catch((_) =>
          setError('Failed to load dataset files. Please try again later.')
        );
  }, [datasetId, vdi, datasetFiles]);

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

  // No need for this section if there are no data files at all
  // (e.g. upload failure)
  if (datasetFiles.upload == null) {
    return null;
  }

  const getFileTableColumns = (
    fileType: FileType
  ): Array<MesaColumn<ZipFileRow>> => {
    const isZipFile = fileType === 'upload';

    const fileListElement = isZipFile
      ? ifNotEmpty(datasetFiles.upload?.contents, (files) => (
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
        ))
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

  const uploadZipFileState: MesaStateProps<ZipFileRow> = MesaState.create({
    columns: getFileTableColumns('upload'),
    rows: [{ fileName: 'upload.zip', fileSize: datasetFiles?.upload?.zipSize }],
  });

  const hasDocuments = !isEmpty(datasetFiles.documents);
  const documentsFileState = hasDocuments
    ? MesaState.create({
        columns: getFileTableColumns('documents'),
        rows: datasetFiles.documents!,
      })
    : null;

  const hasDatasetProperties = !isEmpty(datasetFiles.datasetProperties);
  const datasetPropertiesFileState = hasDatasetProperties
    ? MesaState.create({
        columns: getFileTableColumns('datasetProperties'),
        rows: datasetFiles.datasetProperties!,
      })
    : null;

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
      {hasDocuments && (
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
      {hasDatasetProperties && (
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

type DownloadButtonProps = {
  readonly datasetId: DatasetId;
  readonly enableDownload: boolean;
  readonly fileName: string;
  readonly fileType: FileType;
  readonly vdi: VdiClient;
};

const DownloadButton = ({
  datasetId,
  enableDownload,
  fileName,
  fileType,
  vdi,
}: DownloadButtonProps) => {
  const onClick: MouseEventHandler<HTMLButtonElement> = (e) => {
    e.preventDefault();
    switch (fileType) {
      case 'upload':
        return vdi.getDatasetUploadFile(datasetId);
      case 'documents':
        return vdi.getDatasetDocument(datasetId, fileName);
      case 'datasetProperties':
        return vdi.getVariablePropertiesFile(datasetId, fileName);
    }
  };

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
