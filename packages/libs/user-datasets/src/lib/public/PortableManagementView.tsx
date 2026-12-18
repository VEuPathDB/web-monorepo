import { DatasetId } from '@veupathdb/vdi-client';
import { Loading } from '@veupathdb/wdk-client/lib/Components';
import { ReactElement, useEffect, useState } from 'react';
import { useCurrentUser, useVdiClient } from '../common/hooks';
import { ContextProvider, VdiBundle, WorkspaceContext } from '../common/workspace-context';
import { DataNoun, EdaStudyLinks } from '../config';
import { emptyArray, emptyRecord, ifPresent, resolveVdiBundle } from '../utils';
import { Func } from '../utils/types';
import { ManagementViewController } from '../workspace/manage/ManagementViewController';

export type Props = {
  readonly communityDatasetsEnabled?: boolean;
  readonly datasetId: DatasetId;
  readonly dataNoun: DataNoun;
  readonly detailsPageTitle: string;
  readonly fetchEdaStudyMetadata?: Func<DatasetId, EdaStudyLinks>;
  readonly workspaceTitle: string;
};

export const PortableManagementView = ({
  communityDatasetsEnabled,
  dataNoun,
  datasetId,
  detailsPageTitle,
  fetchEdaStudyMetadata = () => emptyRecord(),
  workspaceTitle,
}: Props): ReactElement => {
  const vdiClient = useVdiClient();
  const user = useCurrentUser();

  const [vdiBundle, setVdiBundle] = useState<VdiBundle>();

  useEffect(
    () => { ifPresent(vdiClient, resolveVdiBundle)?.then(setVdiBundle); },
    [vdiClient],
  );

  if (user == null || vdiBundle == null)
    return <Loading />;

  const context: WorkspaceContext = {
    dataNoun,
    workspaceTitle,
    communityDatasetsEnabled: communityDatasetsEnabled === true,
    managementViewTitle: detailsPageTitle,
    workspaceConfig: {
      fetchEdaStudyMetadata,
      baseDatasetTypeConfigs: emptyArray(),
      uploadFormConfigurators: emptyArray(),
    },
    helpRoute: '/help',
    user: user,
    vdi: vdiBundle,
  };

  return (
    <ContextProvider value={context}>
      <ManagementViewController datasetId={datasetId} />
    </ContextProvider>
  );
};