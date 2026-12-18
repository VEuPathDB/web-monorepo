import React, { ReactElement } from 'react';
import { useDatasetDetails } from '../../../redux';
import { Attribute } from './Attribute';

export const DatasetDescription = (): ReactElement => {
  const description = useDatasetDetails(it => it.description);

  return (
    <Attribute label="Description">
      {description?.split('\n')?.map((line, i, arr) => (
        <React.Fragment key={i}>
          {line}
          {i < arr.length - 1 && <br />}
        </React.Fragment>
      ))}
    </Attribute>
  );
};
