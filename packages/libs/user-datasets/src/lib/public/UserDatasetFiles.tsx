import { Loading } from '@veupathdb/wdk-client/lib/Components';
import { useEffect, useState } from 'react';
import { DatasetFileTable, Props as DatasetFileTableProps } from '../common/components/file-table/DatasetFileTable';
import { useCurrentUser, useVdiClient } from '../common/hooks';
import { ContextProvider, VdiBundle, WorkspaceContext } from '../common/workspace-context';
import { emptyArray, emptyRecord, ifPresent, resolveVdiBundle } from '../utils';

export type Props = DatasetFileTableProps;

export const UserDatasetFiles = ({ datasetId }: Props) => {
  const user = useCurrentUser();
  const vdi = useVdiClient();

  const [vdiBundle, setVdiBundle] = useState<VdiBundle>();

  useEffect(() => {
    ifPresent(vdi, resolveVdiBundle)?.then(setVdiBundle);
  }, [vdi]);

  if (!user || !vdiBundle) return <Loading />;

  const context: WorkspaceContext = {
    workspaceTitle: '',
    managementViewTitle: '',
    dataNoun: { singular: '', plural: '' },
    communityDatasetsEnabled: false,
    workspaceConfig: {
      baseDatasetTypeConfigs: emptyArray(),
      uploadFormConfigurators: emptyArray(),
      fetchEdaStudyMetadata: () => emptyRecord(),
    },
    user: user!,
    vdi: vdiBundle,
    helpRoute: '',
  };

  return (
    <ContextProvider value={context}>
      <DatasetFileTable datasetId={datasetId} />
    </ContextProvider>
  );
};
