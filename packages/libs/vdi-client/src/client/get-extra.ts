import { getPluginListResponse } from '../model/responses/get-plugin-list';
import { getServiceMetadataResponse } from '../model/responses/get-service-metadata';
import { Endpoints } from './api-urls';
import { VdiContext } from './context';
import { decode, Headers } from './utils';

export const getServiceMeta = async (ctx: VdiContext) => decode(
  getServiceMetadataResponse,
  window.fetch(Endpoints.serviceMeta(ctx), { headers: Headers.forRead(ctx) }),
);

export const getPluginList = async (ctx: VdiContext, filter?: string) =>
  decode(getPluginListResponse, window.fetch(
    Endpoints.plugins(ctx) + (filter ? `?install-target=${filter}` : ""),
    { headers: Headers.forRead(ctx) }
  ));