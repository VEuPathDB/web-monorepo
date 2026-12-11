import { DatasetDetails } from '@veupathdb/vdi-client';
import Link from '@veupathdb/wdk-client/lib/Components/Link';
import React, { ReactElement } from 'react';
import { Attribute } from './Attribute';

export type ViewLinkProps = {
  readonly isInstalled: boolean;
  readonly dataset: DatasetDetails;
};

export const ViewLink = ({
  isInstalled,
  dataset: { datasetId, type },
}: ViewLinkProps): ReactElement =>
  !isInstalled || type.name === 'isasimple' || type.name === 'stf' ? (
    <></>
  ) : (
    <Attribute label="View">
      <Link to={`/record/userdataset/EDAUD_${datasetId}`}>
        User dataset details
      </Link>
    </Attribute>
  );
