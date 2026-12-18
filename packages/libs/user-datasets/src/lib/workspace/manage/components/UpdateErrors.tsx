import { ErrorCodes, isVdiError } from '@veupathdb/vdi-client';
import { IconAlt as Icon } from '@veupathdb/wdk-client/lib/Components';
import React, { ReactElement, ReactNode } from 'react';
import { CommunityAccess } from '../../../common/components';
import { useWorkspaceContext } from '../../../common/workspace-context';
import { IllegalStateError, RequestStatus, using } from '../../../utils';
import { Producer, Runnable } from '../../../utils/types';
import { useCommunityUpdateState } from '../ManagementViewHooks';

type Props = {
  readonly CloseButton: Producer<ReactElement>;
  readonly onFixErrors: Runnable;
};

export function UpdateErrors({ CloseButton, onFixErrors }: Props): ReactElement {
  const { dataNoun: { singular } } = useWorkspaceContext();

  const error = using(
    useCommunityUpdateState(),
    state => state.status === RequestStatus.Error
      ? state.error
      : new IllegalStateError('attempted to use error component when no errors were present'),
  );

  const validationErrors = isVdiError(error) && error.status === ErrorCodes.InvalidInput
    ? error.errors
    : null;

  let content: ReactNode;

  const updateButton = validationErrors != null
    ? (
      <button type="button" className="btn edit" onClick={onFixErrors}>
        Add missing information
      </button>
    )
    : null;

  if (validationErrors != null) {
    content = (
      <p>
        Your dataset does not contain enough information to be discoverable
        through <CommunityAccess />.
      </p>
    );
  } else {
    content = (
      <p>
        An error occurred while sharing your {singular.toLowerCase()}. Please
        try again.
      </p>
    );
  }

  return (
    <div className="UserDataset-SharingModal-StatusView">
      <Icon fa="times-circle danger" />
      <h2>More Information Needed</h2>
      {content}
      <div>
        {updateButton}
        <CloseButton />
      </div>
    </div>
  );
}
