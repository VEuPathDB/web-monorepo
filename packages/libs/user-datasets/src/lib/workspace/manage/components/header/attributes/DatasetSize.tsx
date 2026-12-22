import { FileInfo } from '@veupathdb/vdi-client';
import React from 'react';
import { formatFileSize } from 'ud-utils';
import { useDatasetDetails } from '../../../redux';
import { Attribute } from './Attribute';

export const DatasetSize = () => {
  const upload = useDatasetDetails(it => it.files.upload);

  return (
    <Attribute label="Dataset size">
      {formatFileSize(upload?.contents?.reduce(acc, 0) ?? 0)}
    </Attribute>
  );
};

const acc = (total: number, value: FileInfo): number => total + value.fileSize;
