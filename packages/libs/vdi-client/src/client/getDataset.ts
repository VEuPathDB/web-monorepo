import { DatasetId } from '../model';
import { getDatasetResponse } from '../model/responses/datasets/get-dataset';
import { Endpoints } from './api-urls';
import { VdiContext } from './context';
import { decodeResponse, Headers } from './utils';

export const getDataset = async (ctx: VdiContext, datasetId: DatasetId) =>
  decodeResponse(getDatasetResponse, await window.fetch(
    Endpoints.dataset(ctx, datasetId),
    { headers: Headers.forRead(ctx) },
  ));
