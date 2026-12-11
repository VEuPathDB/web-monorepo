import React from 'react';
import { DateTime } from '../../../../../Components/DateTime';
import { Attribute } from './Attribute';

export type CreationTimestampProps = {
  readonly created: string;
};

export const CreationTimestamp = ({ created }: CreationTimestampProps) => (
  <Attribute label="Created">
    <DateTime datetime={created} />
  </Attribute>
);
