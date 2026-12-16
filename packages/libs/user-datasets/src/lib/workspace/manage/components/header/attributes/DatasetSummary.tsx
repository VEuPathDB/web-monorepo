import React from 'react';
import { useDatasetDetails } from '../../../redux';
import { Attribute } from './Attribute';

export const DatasetSummary = () => {
  const summary = useDatasetDetails(it => it.summary)!;

  return (
    <Attribute label="Summary">
      {summary.split('\n').map((line, i, arr) => (
        <React.Fragment key={i}>
          {line}
          {i < arr.length - 1 && <br />}
        </React.Fragment>
      ))}
    </Attribute>
  );
};
