import { ShareOfferFilter } from '../model';
import { shareOfferListResponse } from '../model/responses/users/get-share-offers';
import { getUserMetaResponse } from '../model/responses/users/get-user-info';
import { Endpoints } from './api-urls';
import { VdiContext } from './context';
import { decode, Headers } from './utils';

export const getUserInfo = async (ctx: VdiContext) =>
  decode(getUserMetaResponse, window.fetch(
    Endpoints.userSelf(ctx),
    { headers: Headers.forRead(ctx) }
  ));

export const getUserShareOffers = async (ctx: VdiContext, filter?: ShareOfferFilter) =>
  decode(shareOfferListResponse, window.fetch(
    Endpoints.userShareOffers(ctx) + (filter ? `?status=${filter}` : ""),
    { headers: Headers.forRead(ctx) },
  ));