import React from 'react';
import { Attribute } from './Attribute';
import { PartialUser } from '@veupathdb/vdi-client';
import { Datasets } from '../../../../../utils';

export type DatasetUploaderProps = {
  readonly user: PartialUser;
  readonly isOwner: boolean;
};

export const DatasetUploader = ({ user, isOwner }: DatasetUploaderProps) => (
  <Attribute label="Uploaded by">
    {isOwner ? 'Me' : Datasets.userFullName(user)}
  </Attribute>
);
