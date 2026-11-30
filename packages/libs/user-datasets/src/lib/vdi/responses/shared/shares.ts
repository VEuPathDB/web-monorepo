import * as io from 'io-ts';
import { datasetTypeOutput, partialUser, StringArray } from './shared-fields';

const shareOfferStatus = io.union([
  io.literal('open'),
  io.literal('accepted'),
  io.literal('rejected'),
]);
export const shareOfferListEntry = io.type({
  datasetId: io.string,
  owner: partialUser,
  shareStatus: shareOfferStatus,
  type: datasetTypeOutput,
  installTargets: StringArray,
});

export const ShareOfferActions = {
  Grant: 'grant',
  Revoke: 'revoke',
} as const;

const shareOfferAction = io.union([
  io.literal(ShareOfferActions.Grant),
  io.literal(ShareOfferActions.Revoke),
]);

export const shareOffer = io.type({
  recipient: partialUser,
  status: shareOfferAction,
});
export type ShareOfferListEntry = io.TypeOf<typeof shareOfferListEntry>;
export type ShareOfferAction = io.TypeOf<typeof shareOfferAction>;
export type ShareOffer = io.TypeOf<typeof shareOffer>;
