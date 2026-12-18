import React, { ReactElement, ReactNode } from 'react';

export type Props = {
  readonly className?: string;
  readonly children: ReactNode;
};

export const FieldHelpText = ({ className, children }: Props): ReactElement => (
  <div className={'description column-2' + (className ? +' ' + className : '')}>
    {children}
  </div>
);
