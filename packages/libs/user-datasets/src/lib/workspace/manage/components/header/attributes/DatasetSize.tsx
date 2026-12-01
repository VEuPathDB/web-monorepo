import React from 'react';
import Lodash from 'lodash';

import { Attribute } from './Attribute';
import { formatFileSize } from '../../../../../Utils/formatting';
import { DatasetDetails } from '../../../../../vdi';

export type DatasetSizeProps = {
  readonly dataset: DatasetDetails;
};

export const DatasetSize = ({ dataset: { files: { upload } } } : DatasetSizeProps) => (
  <Attribute label="Dataset size">
    {formatFileSize(
      upload?.contents
        ?.map(it => it.fileSize)
        ?.reduce(Lodash.add, 0)
      ?? 0
    )}
  </Attribute>
);