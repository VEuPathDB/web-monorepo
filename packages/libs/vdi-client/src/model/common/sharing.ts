import { literal, type, TypeOf, union } from 'io-ts';
import { partialUser } from './user-reference';

export const ShareOfferActions = {
  Grant:  'grant',
  Revoke: 'revoke',
} as const;

export type ShareOfferAction = TypeOf<typeof shareOfferAction>;
export const shareOfferAction = union([
  literal(ShareOfferActions.Grant),
  literal(ShareOfferActions.Revoke),
]);

export type ShareOffer = TypeOf<typeof shareOffer>;
export const shareOffer = type({
  recipient: partialUser,
  status: shareOfferAction,
});

