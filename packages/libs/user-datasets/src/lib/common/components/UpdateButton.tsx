import { MesaButton, Pencil } from '@veupathdb/coreui';
import React from 'react';
import { Runnable } from '../../utils/types';
import { useButtonTheme } from '../../utils/theming';

type Props = {
  readonly buttonText: string;
  readonly onPress: Runnable;
};

export const UpdateButton = ({ buttonText, onPress }: Props) => (
  <MesaButton
    text={buttonText}
    textTransform="none"
    onPress={onPress}
    themeRole={undefined}
    icon={Pencil}
    styleOverrides={useButtonTheme()}
  />
);
