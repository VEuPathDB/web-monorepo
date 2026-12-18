import { PartialButtonStyleSpec } from '@veupathdb/coreui/lib/components/buttons';
import React, { ReactElement } from 'react';
import { MesaButton, Trash } from '@veupathdb/coreui';
import { gray, mutedRed } from '@veupathdb/coreui/lib/definitions/colors';
import { Runnable } from 'ud-utils/types';

type Props = {
  buttonText: string;
  onPress: Runnable;
};

const style: PartialButtonStyleSpec = {
  default: {
    color: gray[100],
    textColor: '#4D4D4D',
    dropShadow: {
      color: gray[200],
      blurRadius: '0px',
      offsetX: '0px',
      offsetY: '3px',
    },
    border: {
      color: gray[200],
      style: 'solid',
      width: 1,
    },
  },
  hover: {
    color: mutedRed[500],
    textColor: 'white',
    dropShadow: {
      color: mutedRed[700],
      blurRadius: '0px',
      offsetX: '0px',
      offsetY: '4px',
    },
  },
  pressed: {
    color: mutedRed[600],
    textColor: 'white',
    dropShadow: {
      color: mutedRed[700],
      blurRadius: '0px',
      offsetX: '0px',
      offsetY: '4px',
    },
  },
};

export const DeleteButton = ({ buttonText, onPress }: Props): ReactElement => (
  <MesaButton
    text={buttonText}
    textTransform="none"
    onPress={onPress}
    themeRole={undefined}
    icon={Trash}
    styleOverrides={style}
  />
);
