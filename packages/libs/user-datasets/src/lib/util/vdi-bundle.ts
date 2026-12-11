import { VdiClient } from '@veupathdb/vdi-client';
import { successOrThrow } from '../vdi';
import { VdiBundle } from '../workspace/WorkspaceContext';

export const resolveVdiBundle = async (vdi: VdiClient): Promise<VdiBundle> => {
  return {
    client: vdi,
    serviceInfo: successOrThrow(await vdi.getServiceInformation()),
    plugins: successOrThrow(await vdi.getPluginList()),
  };
};
