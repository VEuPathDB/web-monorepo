import { Tooltip } from '@veupathdb/coreui';
import { IconAlt as Icon, Link } from '@veupathdb/wdk-client/lib/Components';
import { projectIdToDisplayName } from '@veupathdb/wdk-client/lib/Utils/ProjectConstants';
import React from 'react';
import {
  DatasetDetails,
  DatasetListEntry,
  ReconcilerConfig,
  StatusInfo,
  UploadStatusInfo,
} from '@veupathdb/vdi-client';
import { useRouteMatch } from 'react-router-dom';
import { projectId } from '../../config';
import { useWorkspaceContext } from '../../workspace/WorkspaceContext';

type DatasetInfo = Pick<
  DatasetDetails | DatasetListEntry,
  'datasetId' | 'status' | 'installTargets'
>;

export interface Props {
  userDataset: DatasetInfo;
  displayName: string;
  linkToDataset: boolean;
  useTooltip: boolean;
  /**
   * When true, the status icon spins to show the view is watching for changes.
   * Only the detail page polls, so the listing leaves this unset and keeps the
   * static clock — a spinning icon there would imply an update that never comes.
   */
  readonly isPolling?: boolean;
}

const orderedStatuses = [
  'failed-validation',
  'missing-dependency',
  'failed-installation',
  'ready-for-reinstall',
  'running',
  'complete',
];

/**
 * This is a mapping of import and install statuses received from VDI response
 *  import queued                 clock "queued"
 *  import in-progress	          clock "queued"
 *  import complete               clock "queued"
 *  import invalid			          yellow: "validation error on import; this is why"
 *  import failed 			          grey: "error on import (a bug); please let us know"
 *  install running		            clock: "in progress"
 *  install complete		          green: "complete"
 *  install failed-validation     yellow: "validation error on install; this is why"
 *  install failed-installation   grey: "error on install (a bug); pls let us know"
 *  install ready-for-reinstall   grey: "error on install (a bug); pls let us know"
 *  install missing-dependency    yellow: "incompatible, why"
 **/
function getStatus(
  status: StatusInfo,
  dataNoun: string,
  projectDisplayName: string,
  projects: ReadonlyArray<string>,
  vdiConfig: ReconcilerConfig
): { content: React.ReactNode; icon: string } {
  const isTargetingCurrentSite = projects.includes(projectId);

  if (!isTargetingCurrentSite) {
    return {
      content: `This ${dataNoun} was uploaded and installed in a different VEuPathDB Resource.`,
      icon: 'minus-circle',
    };
  }

  if (status.upload.status !== 'success')
    return getUploadStatus(status.upload, dataNoun);
  else
    return getPostUploadStatus(
      status,
      projectId,
      dataNoun,
      projectDisplayName,
      vdiConfig
    );
}

export const computeDatasetStatus = (
  status: StatusInfo,
  dataNoun: string,
  vdiConfig: ReconcilerConfig
) =>
  getStatus(
    status,
    dataNoun,
    projectIdToDisplayName(projectId) ?? projectId,
    [projectId],
    vdiConfig
  );

const queuedStatus = (dataNoun: string) => ({
  content: `This ${dataNoun} is queued.`,
  icon: 'clock-o',
});

const getUploadStatus = (
  details: UploadStatusInfo,
  dataNoun: string
): { content: React.ReactNode; icon: string } => {
  switch (details.status) {
    case 'running':
      return queuedStatus(dataNoun);

    case 'rejected':
      return {
        content: (
          <>
            This {dataNoun} was rejected during initial upload processing:
            <br />
            {details.message?.split('\n').map((line, i, arr) => (
              <React.Fragment key={i}>
                {line}
                {i < arr.length - 1 && <br />}
              </React.Fragment>
            ))}
          </>
        ),
        icon: 'exclamation-circle',
      };

    case 'failed':
      return {
        content: (
          <>
            Initial processing of your uploaded {dataNoun} failed. Please try
            uploading your {dataNoun} again. If the problem persists, please let
            us know through our{' '}
            <Link to="/contact-us" target="_blank">
              support form
            </Link>
            .
          </>
        ),
        icon: 'times-circle',
      };

    default:
      return {
        content: `This ${dataNoun} is queued.`,
        icon: 'clock-o',
      };
  }
};

/**
 * Build dataset status details from information that is only available after
 * the target dataset upload has been successfully processed.
 *
 * This info consists of the "import phase" data preprocessing step, and the
 * data install step for all install target projects.
 */
const getPostUploadStatus = (
  status: StatusInfo,
  projectId: string,
  dataNoun: string,
  projectDisplayName: string,
  vdiConfig: ReconcilerConfig
): { content: React.ReactNode; icon: string } => {
  const importStatus = status.import?.status;
  switch (importStatus) {
    case null:
    case 'queued':
    case 'in-progress':
      return {
        content: `This ${dataNoun} is being processed.`,
        icon: 'clock-o',
      };
    case 'invalid':
      return {
        content: (
          <>
            This {dataNoun} was rejected as invalid during the import phase:
            {renderImportMessages(status.import!.messages || [])}
          </>
        ),
        icon: 'exclamation-circle',
      };
    case 'failed':
      return {
        content: (
          <>
            Failed during the import phase. If the problem persists, please let
            us know through our{' '}
            <Link to="/contact-us" target="_blank">
              support form
            </Link>
            .
          </>
        ),
        icon: 'times-circle',
      };
  }

  if (importStatus !== 'complete') {
    return {
      content: `This ${dataNoun} is queued.`,
      icon: 'clock-o',
    };
  } else {
    const installData = status.install?.find(
      (d) => d.installTarget === projectId
    );
    const metaStatus = installData?.meta.status;
    const metaMessages = installData?.meta.messages || [];
    const dataStatus = installData?.data?.status;
    const dataMessages = installData?.data?.messages || [];

    // Returns the "least" status between metaStatus and dataStatus
    const combinedStatus = orderedStatuses.find(
      (status) => metaStatus === status || dataStatus === status
    );

    switch (combinedStatus) {
      case 'running':
        return {
          content: 'In progress.',
          icon: 'clock-o',
        };
      case 'complete':
        return {
          content: (
            <>
              This {dataNoun} is installed and ready to use in{' '}
              {projectDisplayName}.`,
              {renderInstallMessages([...dataMessages])}
            </>
          ),
          icon: 'check-circle',
        };
      case 'failed-validation':
        return {
          content: (
            <>
              This {dataNoun} was rejected as invalid during the install phase:
              {renderInstallMessages([...metaMessages, ...dataMessages])}
            </>
          ),
          icon: 'exclamation-circle',
        };
      case 'failed-installation':
        return {
          content: (
            <>
              Failed during the install phase. If the problem persists, please
              let us know through our{' '}
              <Link to="/contact-us" target="_blank">
                support form
              </Link>
              .
            </>
          ),
          icon: 'times-circle',
        };
      case 'ready-for-reinstall':
        return {
          content: (
            <>
              This {dataNoun} will be reinstalled within{' '}
              {vdiConfig.fullRunInterval}.
            </>
          ),
          icon: 'minus-circle',
        };
      case 'missing-dependency':
        return {
          content: (
            <>
              This {dataNoun} is incompatible:
              {renderInstallMessages([...metaMessages, ...dataMessages])}
            </>
          ),
          icon: 'exclamation-circle',
        };
      default:
        return {
          content: 'Status unknown at this time.',
          icon: 'clock-o',
        };
    }
  }
};

/**
 * import outputs a list of messages. Render each in a bullet list
 */
const renderImportMessages = (
  messages: ReadonlyArray<string>
): React.ReactNode => {
  if (!messages || messages.length === 0) return null;

  // Always render as bulleted list with newlines as <br>
  return (
    <ul className="status-messages">
      {messages.map((message, index) => (
        <li key={index}>
          {message.split('\n').map((line, i, arr) => (
            <React.Fragment key={i}>
              {line}
              {i < arr.length - 1 && <br />}
            </React.Fragment>
          ))}
        </li>
      ))}
    </ul>
  );
};

/**
 * install-data and install-meta return at most 1 message, as that is all appDb supports
 */
const renderInstallMessages = (messages: string[]): React.ReactNode => {
  if (!messages || messages.length === 0) return null;

  if (messages.length > 1) return renderImportMessages(messages); // as a fail safe

  // split on newline and render as bulleted list
  const lines = messages[0].split('\n').filter((line) => line.trim() !== '');
  if (lines.length === 0) return null;

  return (
    <ul className="status-messages">
      {lines.map((line, index) => (
        <li key={index}>{line}</li>
      ))}
    </ul>
  );
};

export default function DatasetStatus(props: Props) {
  const { url: baseUrl } = useRouteMatch();
  const {
    workspaceConfig: { dataNoun },
    vdi: {
      serviceInfo: {
        configuration: {
          daemons: { reconciler },
        },
      },
    },
  } = useWorkspaceContext();

  const { userDataset, displayName } = props;
  const { installTargets, status } = userDataset;
  const lowercaseSingularDataNoun = dataNoun.singular.toLowerCase();

  const { content, icon: faIcon } = getStatus(
    status,
    lowercaseSingularDataNoun,
    displayName,
    installTargets,
    reconciler
  );

  const link = `${baseUrl}/${userDataset.datasetId}`;
  // While polling, the clock gives way to a spinner: the clock says "this
  // dataset is waiting", the spinner says "and this page is watching it".
  const children = props.isPolling ? (
    <Icon className="StatusIcon StatusIcon--polling" fa="circle-o-notch" />
  ) : (
    <Icon className="StatusIcon" fa={faIcon} />
  );
  if (props.useTooltip && props.linkToDataset) {
    return (
      <Tooltip title={content ?? ''}>
        <Link to={link}>{children}</Link>
      </Tooltip>
    );
  } else if (props.useTooltip && !props.linkToDataset) {
    return <Tooltip title={content ?? ''}>{children}</Tooltip>;
  } else if (!props.useTooltip && props.linkToDataset) {
    return (
      <Link to={link}>
        <React.Fragment>
          {children} {content}
        </React.Fragment>
      </Link>
    );
  } else {
    return (
      <React.Fragment>
        {children} {content}
      </React.Fragment>
    );
  }
}
