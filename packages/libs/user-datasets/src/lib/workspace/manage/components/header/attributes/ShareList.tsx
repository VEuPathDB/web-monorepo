import { ShareOfferActions } from '@veupathdb/vdi-client';
import { isEmpty } from 'lodash';
import React, { ReactElement } from 'react';
import { isNonEmpty, userFullName } from 'ud-utils';
import { useDatasetDetails } from '../../../redux';
import { Attribute } from './Attribute';

export type Props = {
  readonly userIsOwner: boolean;
};

export const ShareList = ({ userIsOwner }: Props): ReactElement => {
  const shares = useDatasetDetails(it => it.shares);

  const grantedShares = userIsOwner && isNonEmpty(shares)
    ? shares.filter((it) => it.status === ShareOfferActions.Grant)
    : [];

  if (isEmpty(grantedShares)) {
    return <></>;
  }

  return (
    <Attribute label="Shared with">
      <ul>
        {grantedShares.map((it, i) => (
          <li key={i}>{userFullName(it.recipient)}</li>
        ))}
      </ul>
    </Attribute>
  );
};
