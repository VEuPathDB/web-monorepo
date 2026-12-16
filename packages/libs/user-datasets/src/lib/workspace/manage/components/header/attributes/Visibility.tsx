import { Public } from '@material-ui/icons';
import React, { ReactElement, ReactNode } from 'react';
import { selectIsPublic, useDatasetDetails } from '../../../redux';
import { Attribute } from './Attribute';

export const Visibility = (): ReactElement => {
  const isPublic = useDatasetDetails(selectIsPublic);

  const content: ReactNode = isPublic
    ? (
      <>
        <Public className="community-visible" /> Public - accessible to the
        public for use and download.
      </>
    )
    : 'Private - only visible to the owner and other users it has been shared it with.';

  return <Attribute label="Visibility">{content}</Attribute>;
};
