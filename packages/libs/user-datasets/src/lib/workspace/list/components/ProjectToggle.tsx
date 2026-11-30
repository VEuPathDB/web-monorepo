import React from 'react';

import { Checkbox } from '@veupathdb/wdk-client/lib/Components';
import { Consumer } from '../../../Utils';
import { DataNoun } from '../../../Common/Configuration';

export type ProjectToggleProps = {
  readonly dataNoun: DataNoun;
  readonly projectName: string;
  readonly filterByProject: boolean;
  readonly setFilterByProject: Consumer<boolean>;
};

export const ProjectToggle = ({
  dataNoun,
  projectName,
  filterByProject,
  setFilterByProject,
}: ProjectToggleProps) => (
  <div
    className="UserDatasetList-ProjectToggle"
    style={{ flex: '0 0 auto', padding: '0 10px' }}
  >
    <label>
      <Checkbox
        value={filterByProject}
        onChange={setFilterByProject}
      />{' '}
      Only show {dataNoun.plural.toLowerCase()} related to{' '}
      <b>{projectName}</b>
    </label>
  </div>
);