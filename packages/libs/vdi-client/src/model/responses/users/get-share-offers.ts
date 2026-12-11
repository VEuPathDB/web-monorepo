import * as io from 'io-ts';
import { completeDatasetType } from '../../common/dataset-type';
import { partialUser } from '../../common/user-reference';
import { stringArray } from '../../common/utility-types';
import { serverError } from '../container-core/server-error';
import { simpleError } from '../container-core/simple-errors';

export type ShareOfferStatus = typeof ShareOfferStatuses[keyof typeof ShareOfferStatuses];
export const ShareOfferStatuses = {
  Open: 'open',
  Accepted: 'accepted',
  Rejected: 'rejected',
} as const;

export type ShareOfferListEntry = io.TypeOf<typeof shareOfferListEntry>;
const shareOfferListEntry = io.type({
  datasetId: io.string,
  owner: partialUser,
  shareStatus: io.union([
    io.literal(ShareOfferStatuses.Open),
    io.literal(ShareOfferStatuses.Accepted),
    io.literal(ShareOfferStatuses.Rejected),
  ]),
  type: completeDatasetType,
  installTargets: stringArray,
});

export type ShareOfferListResponse = io.TypeOf<typeof shareOfferListResponse>;
export const shareOfferListResponse = io.union([
  io.array(shareOfferListEntry),
  simpleError,
  serverError,
]);