import { DatasetId as VdiId } from '@veupathdb/vdi-client';
import React from 'react';
import { Attribute } from './Attribute';

export type DatasetIdProps = {
  readonly datasetId: VdiId;
};

export const DatasetId = ({ datasetId }: DatasetIdProps) => (
  <Attribute label="ID">{datasetId}</Attribute>
);
