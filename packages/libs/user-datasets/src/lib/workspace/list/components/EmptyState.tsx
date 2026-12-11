import React from 'react';
import { IconAlt as Icon } from '@veupathdb/wdk-client/lib/Components';

type Props = {
  readonly message: string;
};

export const EmptyState = ({ message }: Props) => (
  <div className="UserDatasetList-EmptyState">
    <Icon fa="table" className="EmptyState-Icon" />
    {typeof message === 'string' ? <p>{message}</p> : message}
  </div>
);
