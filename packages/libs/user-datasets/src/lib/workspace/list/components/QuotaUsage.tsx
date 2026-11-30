import React from 'react';
import { IconAlt as Icon } from '@veupathdb/wdk-client/lib/Components';

import { formatFileSize } from '../../../Utils/formatting';

export type QuotaUsageProps = {
  readonly totalDataSize: number;
  readonly userQuotaSize: number;
};

export const QuotaUsage = ({
  totalDataSize,
  userQuotaSize,
}: QuotaUsageProps) => (
  <div style={{ flex: '0 0 auto', padding: '0 10px' }}>
    <Icon fa="info-circle" /> {formatFileSize(totalDataSize)} (
    {normalizePercentage(totalDataSize / userQuotaSize)}%) of{' '}
    {formatFileSize(userQuotaSize)} used
  </div>
);

const normalizePercentage = (value: number)=>
  Math.floor(value * 100) / 100;