import React, { ReactElement, useCallback } from 'react';
import { GrantAccessButton as Button, GrantType } from 'ud-common/components/GrantAccessButton';
import { useWorkspaceContext } from 'ud-common/workspace-context';
import { Consumer, Possible, Runnable } from 'ud-utils/types';

export enum CommunityPromotability {
  CanPromote,
  NotInstalled,
  MissingDatasetProperties,
  UnknownError,
}

export type Props = {
  readonly openPromotionModal: Runnable;
  readonly openSharingModal: Runnable;
  readonly promotability: CommunityPromotability;
};

export const GrantAccessButton = ({
  openPromotionModal,
  openSharingModal,
  promotability,
}: Props): ReactElement => {
  const {
    dataNoun: { singular: dataNoun },
    communityDatasetsEnabled,
  } = useWorkspaceContext();

  const onPress = useCallback<Consumer<GrantType>>(
    (grantType) => {
      switch (grantType) {
        case GrantType.Community:
          openPromotionModal();
          break;
        case GrantType.Individual:
          openSharingModal();
          break;
      }
    },
    [openSharingModal, openPromotionModal]
  );

  return (
    <Button
      buttonText={`Grant Access to ${dataNoun}`}
      onPress={onPress}
      disableCommunityReason={makeUnpromotableMessage(promotability)}
      communityDatasetsEnabled={communityDatasetsEnabled}
    />
  );
};

const makeUnpromotableMessage = (promotability: CommunityPromotability): Possible<string> => {
  switch (promotability) {
    case CommunityPromotability.CanPromote:
      return undefined;

    // allow the promote link to be enabled.  the user will be forced to add
    // the missing dataset properties file as a next step.
    case CommunityPromotability.MissingDatasetProperties:
      return undefined;

    case CommunityPromotability.NotInstalled:
      return 'Datasets that have not been installed cannot be made public.';

    default:
      return 'Dataset cannot be made public at this time due to a site error.';
  }
};
