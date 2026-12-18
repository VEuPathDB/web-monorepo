import { getDatasetListResponse } from '../model/responses/datasets/get-datasets';
import { Endpoints } from './api-urls';
import { VdiContext } from './context';
import { decodeResponse, Headers } from './utils';

export const getPublicDatasets = async (ctx: VdiContext) =>
  decodeResponse(getDatasetListResponse, await window.fetch(
    Endpoints.publicDatasets(ctx),
    { headers: Headers.forRead(ctx) },
  ));
