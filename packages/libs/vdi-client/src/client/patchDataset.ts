import { DatasetId, PatchDatasetRequest } from '../model';
import { patchDatasetResponse } from '../model/responses/datasets/patch-dataset';
import { Endpoints } from './api-urls';
import { VdiContext } from './context';
import { decodeResponse, Headers } from './utils';

export const patchDataset = async (
  ctx: VdiContext,
  datasetId: DatasetId,
  payload: PatchDatasetRequest,
) => decodeResponse(patchDatasetResponse, await window.fetch(
  Endpoints.dataset(ctx, datasetId),
  {
    method: 'PATCH',
    headers: Headers.forWriteJson(ctx),
    body: JSON.stringify(payload),
  },
));