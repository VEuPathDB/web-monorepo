import { FilledButton, Modal } from '@veupathdb/coreui';
import { DatasetDetails, Visibilities } from '@veupathdb/vdi-client';
import { IconAlt as Icon, Loading } from '@veupathdb/wdk-client/lib/Components';
import React, { ReactElement, useCallback } from 'react';
import { useDispatch } from 'react-redux';
import { useWorkspaceContext } from 'ud/common/workspace-context';
import { RequestStatus } from 'ud/utils';
import { updateDatasetVisibility } from 'ud/workspace/manage/redux/set-public';
import { useCommunityUpdateState } from '../ManagementViewHooks';
import { UpdateErrors } from './UpdateErrors';

import '../../../common/components/sharing-modal/UserDatasetSharingModal.scss';

export type CommunityModalProps = {
  readonly dataset: DatasetDetails;
  readonly onClose: () => void;
  readonly onFixErrors: () => void;
};

export const MakePublicModal = (props: CommunityModalProps): ReactElement => {
  const { dataNoun } = useWorkspaceContext();
  const { dataset, onClose } = props;

  const update = useCommunityUpdateState();

  const targetNounLower = dataNoun.singular.toLowerCase();
  const datasetNoun = 'this ' + targetNounLower;

  const CloseButton = () => (
    <button className="btn" type="button" onClick={() => onClose()}>
      Close this window
    </button>
  );

  let content: ReactElement;

  switch (update.status) {
    case RequestStatus.Pending:
      content = <Loading />;
      break;

    case RequestStatus.Error:
      content = (
        <UpdateErrors
          CloseButton={CloseButton}
          onFixErrors={props.onFixErrors}
        />
      );
      break;

    case RequestStatus.Success:
      content = (
        <div className="UserDataset-SharingModal-StatusView">
          <Icon fa="check-circle success" />
          <h2>Public Access updated successfully.</h2>
          <CloseButton />
        </div>
      );
      break;

    default:
      content = <PromptOptions dataset={dataset} />;
      break;
  }

  return (
    <Modal
      title={`Manage Public Access to ${datasetNoun}`}
      themeRole="primary"
      includeCloseButton
      toggleVisible={onClose}
      visible
      titleSize="small"
    >
      <div className="UserDataset-SharingModal">{content}</div>
    </Modal>
  );
};

type PromptProps = { readonly dataset: DatasetDetails };

const PromptOptions = ({
  dataset: { datasetId, visibility, owner },
}: PromptProps): ReactElement => {
  const { user, dataNoun } = useWorkspaceContext();

  const dispatch = useDispatch();

  const isPublic = visibility === 'public';
  const isOwned = owner.userId === user.id;

  const action = useCallback(
    () => {
      if (isOwned)
        dispatch(updateDatasetVisibility(
          datasetId,
          isPublic ? Visibilities.Private : Visibilities.Public,
        ));
    },
    [dispatch, datasetId, isPublic, isOwned],
  );

  const buttonText = isPublic ? 'Revoke public access' : 'Grant public access';

  return (
    <div className="UserDataset-SharingModal-FormView">
      <div className="UserDataset-SharingModal-VisibilitySection">
        <p className="UserDataset-SharingModal-Subtitle">
          <em>
            Public {dataNoun.plural} can be viewed and downloaded by all users.
          </em>
        </p>
        <div>
          <FilledButton
            disabled={!isOwned}
            themeRole="primary"
            styleOverrides={{
              container: {
                margin: '1em 0',
              },
            }}
            text={buttonText}
            onPress={action}
          />
        </div>
      </div>
    </div>
  );
};
