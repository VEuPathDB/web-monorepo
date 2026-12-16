import Icon from '@veupathdb/coreui/lib/components/Mesa/Components/Icon';
import { StatusInfo } from '@veupathdb/vdi-client';
import { isEqual } from 'lodash';
import React, { ReactElement, useMemo } from 'react';
import { useSelector } from 'react-redux';
import { computeDatasetStatus } from 'ud-common/components/DatasetStatus';
import { useWorkspaceContext } from 'ud-common/workspace-context';
import { datasetDetailSelector, Selector } from '../../../redux';
import { Attribute } from './Attribute';

const select: Selector<StatusInfo> = state => datasetDetailSelector(state)?.status;

export const UnifiedStatus = (): ReactElement => {
  const status = useSelector(select, isEqual)!;

  const {
    dataNoun: { singular: dataNoun },
    vdi: { serviceInfo: { configuration: { daemons: { reconciler } } } },
  } = useWorkspaceContext();

  const statusContent = useMemo(
    () => computeDatasetStatus(status, dataNoun, reconciler),
    [status, reconciler, dataNoun],
  );

  return (
    <Attribute label="Status">
      <Icon className="StatusIcon" fa={statusContent?.icon} />
      {statusContent?.content}
    </Attribute>
  );
};
