import { DatasetDetails } from '@veupathdb/vdi-client';
import Lodash from 'lodash';
import React from 'react';
import { formatFileSize } from '../../../../../public/formatting';
import { Attribute } from './Attribute';

export type DatasetSizeProps = {
  readonly dataset: DatasetDetails;
};

export const DatasetSize = ({
  dataset: {
    files: { upload },
  },
}: DatasetSizeProps) => (
  <Attribute label="Dataset size">
    {formatFileSize(
      upload?.contents?.map((it) => it.fileSize)?.reduce(Lodash.add, 0) ?? 0
    )}
  </Attribute>
);
