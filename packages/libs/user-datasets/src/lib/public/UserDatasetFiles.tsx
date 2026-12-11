import { Loading } from '@veupathdb/wdk-client/lib/Components';
import { useEffect, useState } from 'react';
import {
  DatasetFileTable as FileTable,
  Props as FileTableProps,
} from '../common/components/file-table';
import { useCurrentUser } from '../Hooks/global-state';
import { useVdiClient } from '../Hooks/useVdiClient';
import { emptyArray, ifPresent, IllegalStateError } from '../util';
import { resolveVdiBundle } from '../util/vdi-bundle';
import {
  VdiBundle,
  WorkspaceContext,
  WorkspaceContextProvider,
} from '../workspace/WorkspaceContext';

export type Props = FileTableProps;

export const UserDatasetFiles = ({ datasetId, ...props }: Props) => {
  const user = useCurrentUser();
  const vdi = useVdiClient();

  const [vdiBundle, setVdiBundle] = useState<VdiBundle>();

  useEffect(() => {
    ifPresent(vdi, resolveVdiBundle)?.then(setVdiBundle);
  }, [vdi]);

  if (!user || !vdiBundle) return <Loading />;

  const context: WorkspaceContext = {
    workspaceConfig: {
      workspaceTitle: '',
      dataNoun: { singular: '', plural: '' },
      communityDatasetsEnabled: false,
      baseDatasetTypeConfigs: emptyArray(),
      uploadFormConfigurators: emptyArray(),
      fetchEdaStudyMetadata: () => {
        throw new IllegalStateError('called from non ud-workspace component');
      },
    },
    user: user!,
    vdi: vdiBundle,
    helpRoute: '',
  };

  return (
    <WorkspaceContextProvider value={context}>
      <FileTable datasetId={datasetId} />
    </WorkspaceContextProvider>
  );
};
