import React, { ReactElement, ReactNode, useCallback, useState } from 'react';
import { Runnable } from '../../../utils/types';

export type Props = {
  readonly header: ReactNode;
  readonly className?: string;
  readonly children: ReactNode;
};

export const InputBlock = ({
  children,
  className,
  header,
}: Props): ReactElement => {
  const [expanded, setExpanded] = useState(true);

  const toggle = useCallback(
    () => setExpanded(!expanded),
    [expanded, setExpanded]
  );

  let cn = 'input-block';

  if (className) {
    cn += className;
  }

  if (!expanded) {
    cn += ' collapsed';
  }

  return (
    <div className={cn}>
      <InputBlockHeader expanded={expanded} toggle={toggle}>
        {header}
      </InputBlockHeader>

      {children}
    </div>
  );
};

type HeaderProps = {
  readonly expanded: boolean;
  readonly toggle: Runnable;
  readonly children: ReactNode;
};

const InputBlockHeader = ({ expanded, toggle, children }: HeaderProps) => (
  <h4 onClick={toggle}>
    <i className={'fa fa-chevron-' + (expanded ? 'down' : 'right')}></i>
    {children}
  </h4>
);
