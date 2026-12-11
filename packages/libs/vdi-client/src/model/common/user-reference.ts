import { intersection, partial, string, type, TypeOf } from 'io-ts';
import { wdkUserId } from './utility-types';

export type PartialUser = TypeOf<typeof partialUser>;
export const partialUser = intersection([
  type({ userId: wdkUserId }),
  partial({
    firstName: string,
    lastName: string,
    email: string,
    affiliation: string,
  }),
]);