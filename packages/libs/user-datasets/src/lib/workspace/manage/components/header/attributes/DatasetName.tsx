import React, { ReactElement } from 'react';
import { useWorkspaceContext } from 'ud-common/workspace-context';
import { useDatasetDetails } from '../../../redux';
import { Attribute } from './Attribute';

export const DatasetName = (): ReactElement => {
  const name = useDatasetDetails(it => it.name);
  const { managementViewTitle: attributeLabel } = useWorkspaceContext();

  return (
    <Attribute label={attributeLabel} className="name">
      {name}
    </Attribute>
  );
};
