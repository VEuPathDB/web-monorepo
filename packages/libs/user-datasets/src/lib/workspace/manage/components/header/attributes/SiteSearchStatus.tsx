import React, { ReactElement } from 'react';
import { selectIsPublic, useDatasetDetails } from '../../../redux';
import { Attribute } from './Attribute';

export const SiteSearchStatus = (): ReactElement => {
  const isPublic = useDatasetDetails(selectIsPublic);

  const message = isPublic
    ? 'Enabled for public datasets'
    : 'Disabled for private datasets';

  return <Attribute label="Site search status">{message}</Attribute>;
};
