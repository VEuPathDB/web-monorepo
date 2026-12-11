import { PostDatasetRequest, PostDatasetResponse, PostRequestFields } from '../model';
import { postDatasetResponse } from '../model/responses/datasets/post-dataset';
import { Endpoints } from './api-urls';
import { VdiContext } from './context';
import { decodeXhrResponse, fileField, Headers, jsonField, sendMultipartRequest, urlField } from './utils';

export const postDataset = async (
  ctx: VdiContext,
  {
    metadata,
    variablePropertiesFiles,
    documentFiles,
    ...request
  }: PostDatasetRequest,
  onProgress?: (current: number, total: number) => void,
): Promise<PostDatasetResponse> => {
  const fields = [jsonField(PostRequestFields.Metadata, metadata)];

  if ('dataUrl' in request)
    fields.push(urlField(PostRequestFields.DataSourceUrl, request.dataUrl));
  else
    fields.push(...request.dataFiles
      .map(it => fileField(PostRequestFields.DataFiles, it)));

  if (Array.isArray(variablePropertiesFiles))
    fields.push(...variablePropertiesFiles
      .map(it => fileField(PostRequestFields.DataPropsFiles, it)));

  if (Array.isArray(documentFiles))
    fields.push(...documentFiles
      .map(it => fileField(PostRequestFields.DocumentFile, it)));

  const response = await sendMultipartRequest({
    url: Endpoints.datasets(ctx),
    method: 'POST',
    fields: fields,
    headers: Headers.forRead(ctx),
    onProgress: onProgress,
  });

  return decodeXhrResponse(postDatasetResponse, response);
};
