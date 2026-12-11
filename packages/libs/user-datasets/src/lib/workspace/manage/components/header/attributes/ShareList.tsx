import { DatasetDetails } from '@veupathdb/vdi-client';
import { isEmpty } from 'lodash';
import React, { ReactElement } from 'react';
import { isNonEmpty } from '../../../../../util';
import { Datasets } from '../../../../../vdi';
import { Attribute } from './Attribute';

export type ShareListProps = {
  readonly userIsOwner: boolean;
  readonly dataset: DatasetDetails;
};

export const ShareList = ({
  userIsOwner,
  dataset: { shares },
}: ShareListProps): ReactElement => {
  const grantedShares =
    userIsOwner && isNonEmpty(shares)
      ? shares.filter((it) => it.status === 'grant')
      : [];

  if (isEmpty(grantedShares)) {
    return <></>;
  }

  return (
    <Attribute label="Shared with">
      <ul>
        {grantedShares.map((it, i) => (
          <li key={i}>{Datasets.userFullName(it.recipient)}</li>
        ))}
      </ul>
    </Attribute>
  );
};
