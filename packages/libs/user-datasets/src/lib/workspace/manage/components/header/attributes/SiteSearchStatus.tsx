import React from 'react';

import { Attribute } from './Attribute';
import { Visibility } from '../../../../../vdi';

export type SiteSearchStatusProps = {
  readonly visibility: Visibility;
};

export const SiteSearchStatus = ({ visibility }: SiteSearchStatusProps) => (
  <Attribute label="Site search status">
    {
      visibility === 'public'
        ? 'Enabled for public datasets'
        : 'Disabled for private datasets'
    }
  </Attribute>
);