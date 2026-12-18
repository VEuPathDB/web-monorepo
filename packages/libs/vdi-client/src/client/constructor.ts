import { partial } from 'lodash';
import { VdiContext } from './context';
import { deleteDataset, deleteDocument, deleteVarProps } from './deletes';
import { getPluginList, getServiceMeta } from './get-extra';
import { getDocumentFile, getMetaFile, getPropsFile, getUploadFile } from './get-file';
import { getUserInfo, getUserShareOffers } from './get-user-info';
import { getDataset } from './getDataset';
import { getDatasetFiles } from './getDatasetFiles';
import { getDatasetList } from './getDatasetList';
import { getPublicDatasets } from './getPublicDatasets';
import { patchDataset } from './patchDataset';
import { postDataset } from './postDataset';
import { putDocument, putVarProps } from './put-file';
import { putShareOffer, putShareReceipt } from './put-shares';
import { putDataset } from './putDataset';
import { VdiClient } from './vdi-client';

/**
 * Constructs a new VDI API client instance.
 *
 * @param vdiUrl Base URL of the VDI REST API.
 *
 * @param authToken Bearer token for authenticated requests.
 *
 * @param includeTraceIds Whether requests made to VDI should include a trace id
 * header.
 */
export const newVdiClient = (
  vdiUrl: string,
  authToken: string,
  includeTraceIds: boolean = true,
): VdiClient => {
  const context: VdiContext = {
    url: vdiUrl,
    authorization: authToken,
    includeTraceIds
  };

  return Object.freeze({
    deleteDataset: partial(deleteDataset, context),
    deleteDatasetDocument: partial(deleteDocument, context),
    deleteVariablePropertiesFile: partial(deleteVarProps, context),
    getDatasetDetails: partial(getDataset, context),
    getDatasetDocument: partial(getDocumentFile, context),
    getDatasetFiles: partial(getDatasetFiles, context),
    getDatasetList: partial(getDatasetList, context),
    getDatasetMetaFile: partial(getMetaFile, context) as VdiClient['getDatasetMetaFile'],
    getDatasetUploadFile: partial(getUploadFile, context),
    getPluginList: partial(getPluginList, context),
    getPublicDatasetList: partial(getPublicDatasets, context),
    getServiceInformation: partial(getServiceMeta, context),
    getUserMetadata: partial(getUserInfo, context),
    getUserShareOffers: partial(getUserShareOffers, context),
    getVariablePropertiesFile: partial(getPropsFile, context),
    postDataset: partial(postDataset, context),
    patchDataset: partial(patchDataset, context),
    putDataset: partial(putDataset, context),
    putDatasetDocument: partial(putDocument, context),
    putDatasetShareOffer: partial(putShareOffer, context),
    putDatasetShareReceipt: partial(putShareReceipt, context),
    putVariablePropertiesFile: partial(putVarProps, context),
  });
};