import Icon from '@veupathdb/coreui/lib/components/Mesa/Components/Icon';
import { DatasetDetails } from '@veupathdb/vdi-client';
import React, { ReactElement, useMemo } from 'react';
import { computeDatasetStatus } from '../../../../../common/components/DatasetStatus';
import { VdiBundle } from '../../../../../common/workspace-context';
import { Attribute } from './Attribute';

export type UnifiedStatusProps = {
  readonly dataset: DatasetDetails;
  readonly dataNoun: string;
  readonly vdiMetadata: VdiBundle;
};

export const UnifiedStatus = ({
  dataset: { status },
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
    [status, reconciler, dataNoun]
  );

  return (
    <Attribute label="Status">
      <Icon className="StatusIcon" fa={statusContent?.icon} />
      {statusContent?.content}
    </Attribute>
  );
};
