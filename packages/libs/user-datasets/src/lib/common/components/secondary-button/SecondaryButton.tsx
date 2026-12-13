import React, { ReactNode } from 'react';
import { Runnable } from '../../../utils/types';

import './SecondaryButton.scss';

export type Props = {
  readonly children: ReactNode;
  readonly disabled: boolean;
  readonly onClick: Runnable;
};

export const SecondaryButton = ({ children, ...attrs }: Props) => (
  <button type="button" className="ud-secondary-action" {...attrs}>
    {children}
  </button>
);
