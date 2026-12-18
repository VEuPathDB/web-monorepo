import React from 'react';
import { useDatasetDetails } from '../../../redux';
import { Attribute } from './Attribute';
import { userFullName } from 'ud-utils';

export type DatasetUploaderProps = {
  readonly isOwner: boolean;
};

export const DatasetUploader = ({ isOwner }: DatasetUploaderProps) => {
  const owner = useDatasetDetails(it => it.owner)!;

  return (
    <Attribute label="Uploaded by">
      {isOwner ? 'Me' : userFullName(owner)}
    </Attribute>
  );
};
