import { DatasetId, PutShareOfferRequest, PutShareReceiptRequest, WdkUserId } from '../model';
import { putShareOfferResponse } from '../model/responses/put-share-offer';
import { putShareReceiptResponse } from '../model/responses/put-share-receipt';
import { Endpoints } from './api-urls';
import { VdiContext } from './context';
import { decodeResponse, Headers } from './utils';

export const putShareOffer = async (
  ctx: VdiContext,
  dataset: DatasetId,
  recipient: WdkUserId,
  offer: PutShareOfferRequest,
) => decodeResponse(putShareOfferResponse, await window.fetch(
  Endpoints.shareOffer(ctx, dataset, recipient),
  {
    method: 'PUT',
    headers: Headers.forWriteJson(ctx),
    body: JSON.stringify(offer)
  }
));

export const putShareReceipt = async (
  ctx: VdiContext,
  dataset: DatasetId,
  recipient: WdkUserId,
  receipt: PutShareReceiptRequest,
) => decodeResponse(putShareReceiptResponse, await window.fetch(
  Endpoints.shareReceipt(ctx, dataset, recipient),
  {
    method: 'PUT',
    headers: Headers.forWriteJson(ctx),
    body: JSON.stringify(receipt),
  }
));