import React from 'react';

import { Attribute } from './Attribute';
import { DatasetDetails } from '../../../../../vdi';

export type DatasetTypeProps = {
  readonly dataset: DatasetDetails;
};

export const DatasetType = ({ dataset: { type } }: DatasetTypeProps) => (
  <Attribute label="Data type">
    {type.category} ({type.name} {type.version})
  </Attribute>
);
