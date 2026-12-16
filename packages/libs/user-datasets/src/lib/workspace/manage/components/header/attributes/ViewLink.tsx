import { DatasetId } from '@veupathdb/vdi-client';
import Link from '@veupathdb/wdk-client/lib/Components/Link';
import React, { ReactElement } from 'react';
import { selectType, useDatasetDetails } from '../../../redux';
import { Attribute } from './Attribute';

export type Props = {
  readonly datasetId: DatasetId;
  readonly isInstalled: boolean;
};

export const ViewLink = ({ datasetId, isInstalled }: Props): ReactElement => {
  const type = useDatasetDetails(selectType)!;

  return !isInstalled || type.name === 'isasimple' || type.name === 'stf'
    ? (<></>)
    : (
      <Attribute label="View">
        <Link to={`/record/userdataset/EDAUD_${datasetId}`}>
          User dataset details
        </Link>
      </Attribute>
    );
};
