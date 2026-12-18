import React from 'react';
import { useDatasetDetails } from '../../../redux';
import { Attribute } from './Attribute';

export const DatasetType = () => {
  const type = useDatasetDetails(it => it.type)!;

  return (
    <Attribute label="Data type">
      {type.category} ({type.name} {type.version})
    </Attribute>
  );
};
