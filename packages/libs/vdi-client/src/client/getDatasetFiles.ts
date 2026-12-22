import { DatasetId } from '../model';
import { getDatasetFilesResponse } from '../model/responses/datasets/get-dataset-files';
import { Endpoints } from './api-urls';
import { VdiContext } from './context';
import { decodeResponse, Headers } from './utils';

export const getDatasetFiles = async (ctx: VdiContext, id: DatasetId) =>
  decodeResponse(getDatasetFilesResponse, await window.fetch(
    Endpoints.datasetFiles(ctx, id),
    { headers: Headers.forRead(ctx) },
  ));