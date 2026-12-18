import { GetDatasetListQueryParams } from '../model';
import { getDatasetListResponse } from '../model/responses/datasets/get-datasets';
import { Endpoints } from './api-urls';
import { VdiContext } from './context';
import { decodeResponse, Headers } from './utils';

export const getDatasetList = async (ctx: VdiContext, query?: GetDatasetListQueryParams) =>
  decodeResponse(getDatasetListResponse, await window.fetch(
    Endpoints.datasets(ctx) + formatQuery(query),
    { headers: Headers.forRead(ctx) },
  ));

const formatQuery = (params: GetDatasetListQueryParams | undefined) =>
  !params || Object.keys(params).length === 0
    ? ''
    : '?' + Object.entries(params)
      .map(([key, value]) => `${key}=${encodeURIComponent(value)}`)
      .join('&');
