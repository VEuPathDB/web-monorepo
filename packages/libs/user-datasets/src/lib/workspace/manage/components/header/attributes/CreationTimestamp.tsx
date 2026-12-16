import { DatasetDetails } from '@veupathdb/vdi-client';
import React from 'react';
import { DateTime } from 'ud-common/components';
import { Func } from 'ud-utils/types';
import { useDatasetDetails } from '../../../redux';
import { Attribute } from './Attribute';

const select: Func<DatasetDetails, string> = it => it.created;

export const CreationTimestamp = () => {
  const created = useDatasetDetails(select)!;

  return (
    <Attribute label="Created">
      <DateTime datetime={created} />
    </Attribute>
  );
};
