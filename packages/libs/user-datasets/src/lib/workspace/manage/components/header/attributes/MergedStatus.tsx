import Icon from '@veupathdb/coreui/lib/components/Mesa/Components/Icon';
import { StatusInfo } from '@veupathdb/vdi-client';
import React, { ReactElement, useMemo } from 'react';
import { computeDatasetStatus } from 'ud-common/components/DatasetStatus';
import { VdiBundle } from 'ud-common/workspace-context';
import { Attribute } from './Attribute';

export type UnifiedStatusProps = {
  readonly status: StatusInfo;
  readonly dataNoun: string;
  readonly vdiMetadata: VdiBundle;
};

export const UnifiedStatus = ({
  status,
  dataNoun,
  vdiMetadata: {
    serviceInfo: {
      configuration: {
        daemons: { reconciler },
      },
    },
  },
}: UnifiedStatusProps): ReactElement => {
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
