import React, { ReactElement } from 'react';
import { GrantAccessButton as Button } from '../../../../../common/components/GrantAccessButton';
import { useWorkspaceContext } from '../../../../../common/workspace-context';
import { Runnable } from '../../../../../utils/types';
import { CommunityPromotability } from '../../../model';

export type GrantAccessButtonProps = {
  readonly openPromotionModal: Runnable;
  readonly openSharingModal: Runnable;
  readonly promotability: CommunityPromotability;
};

export const GrantAccessButton = ({
  openPromotionModal,
  openSharingModal,
  promotability,
}: GrantAccessButtonProps): ReactElement => {
  const {
    dataNoun: { singular: dataNoun },
    communityDatasetsEnabled,
  } = useWorkspaceContext();

  return (
    <Button
      buttonText={`Grant Access to ${dataNoun}`}
      onPress={(grantType) => {
        switch (grantType) {
          case 'community':
            openPromotionModal();
            break;
          case 'individual':
            openSharingModal();
            break;
          default:
            // noop
            break;
        }
      }}
      disableCommunityReason={makeUnpromotableMessage(promotability)}
      communityDatasetsEnabled={communityDatasetsEnabled}
    />
  );
};

const makeUnpromotableMessage = (promotability: CommunityPromotability) => {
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
