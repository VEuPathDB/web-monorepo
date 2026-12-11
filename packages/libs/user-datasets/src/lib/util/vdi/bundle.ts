import { VdiClient } from '@veupathdb/vdi-client';
import { VdiBundle } from '../../common/context';
import { successOrThrow } from '../../util';

export const resolveVdiBundle = async (vdi: VdiClient): Promise<VdiBundle> => {
  return {
    client: vdi,
    serviceInfo: successOrThrow(await vdi.getServiceInformation()),
    plugins: successOrThrow(await vdi.getPluginList()),
  };
};
