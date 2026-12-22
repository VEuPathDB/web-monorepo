import React from 'react';
import { MesaButton, Share, SingleSelect } from '@veupathdb/coreui';
import { useButtonTheme } from 'ud-utils/theming';
import { Consumer } from 'ud-utils/types';

export enum GrantType { Community, Individual }

type Props = {
  readonly disableCommunityReason?: string;
  readonly communityDatasetsEnabled: boolean;
  readonly buttonText: string;
  readonly onPress: Consumer<GrantType>;
};

export const GrantAccessButton = ({
  buttonText,
  onPress,
  communityDatasetsEnabled,
  disableCommunityReason,
}: Props) => {
  const buttonTheme = useButtonTheme();

  if (!communityDatasetsEnabled) {
    return (
      <MesaButton
        text={buttonText}
        textTransform="none"
        onPress={() => onPress(GrantType.Individual)}
        themeRole="primary"
        icon={Share}
        styleOverrides={buttonTheme}
      />
    );
  }

  return (
    <SingleSelect<GrantType | undefined>
      styleOverrides={buttonTheme}
      items={[
        {
          display: disableCommunityReason
            ? (
              <span title={disableCommunityReason}>
                <Share fill="black" /> Public access
              </span>
            )
            : (
              <>
                <Share fill="black" /> Public access
              </>
            ),
          value: GrantType.Community,
          disabled: !!disableCommunityReason,
        },
        {
          display: (
            <>
              <Share fill="black" /> Individual access
            </>
          ),
          value: GrantType.Individual,
        },
      ]}
      value={undefined}
      onSelect={(value): void => {
        if (value == null) return;
        onPress(value);
      }}
      buttonDisplayContent={`Manage access`}
    />
  );
};
