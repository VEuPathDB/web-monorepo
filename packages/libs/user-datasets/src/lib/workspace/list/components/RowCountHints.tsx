import React from 'react';
import { DataNoun } from '../../../Common/Configuration';

export type RowCountHintsProps = {
  readonly totalRowCount: number;
  readonly filteredRowCount: number;
  readonly dataNoun: DataNoun;
};

export const RowCountHints = ({
  totalRowCount,
  filteredRowCount,
  dataNoun,
}: RowCountHintsProps) => (
  <div style={{ flex: '0 0 auto', padding: '0 10px' }}>
    Showing {filteredRowCount} of {totalRowCount}{' '}
    {totalRowCount === 1
      ? dataNoun.singular.toLowerCase()
      : dataNoun.plural.toLowerCase()}
  </div>
);