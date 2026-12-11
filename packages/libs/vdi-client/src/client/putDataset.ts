import { DatasetId, PostRequestFields, PutDatasetRequest, PutDatasetResponse } from '../model';
import { putDatasetResponse } from '../model/responses/datasets/put-dataset';
import { Endpoints } from './api-urls';
import { VdiContext } from './context';
import { decodeXhrResponse, fileArray, Headers, jsonField, sendMultipartRequest, urlField } from './utils';

export const putDataset = async (
  ctx: VdiContext,
  datasetId: DatasetId,
  request: PutDatasetRequest,
  onProgress?: (current: number, total: number) => void,
): Promise<PutDatasetResponse> => {
  const fields = [jsonField(PostRequestFields.Metadata, request.metadata)];

  if ('dataUrl' in request)
    fields.push(urlField(PostRequestFields.DataSourceUrl, request.dataUrl));
  else
    fields.push(...fileArray(PostRequestFields.DataFiles, request.dataFiles));

  if (Array.isArray(request.variablePropertiesFiles))
    fields.push(...fileArray(PostRequestFields.DataPropsFiles, request.variablePropertiesFiles));

  if (Array.isArray(request.documentFiles))
    fields.push(...fileArray(PostRequestFields.DocumentFile, request.documentFiles));

  return decodeXhrResponse(putDatasetResponse, await sendMultipartRequest({
    url: Endpoints.dataset(ctx, datasetId),
    method: 'PUT',
    fields: fields,
    headers: Headers.forRead(ctx),
    onProgress: onProgress,
  }));
};