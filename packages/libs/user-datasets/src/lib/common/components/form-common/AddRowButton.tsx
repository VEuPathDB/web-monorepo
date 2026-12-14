import React, { ButtonHTMLAttributes, ReactElement } from 'react';
import { isNonBlank } from '../../../utils';
import { Runnable } from '../../../utils/types';

export type Props = ButtonHTMLAttributes<HTMLButtonElement> & {
  readonly onClick: Runnable;
};

export const AddRowButton = ({
  children,
  className,
  onClick,
  ...props
}: Props): ReactElement => {
  const cn = 'input-appender' + (isNonBlank(className) ? ' ' + className : '');

  return (
    <span className={cn}>
      <button className={cn} type="button" onClick={onClick} {...props}>
        {children}
      </button>
    </span>
  );
};
