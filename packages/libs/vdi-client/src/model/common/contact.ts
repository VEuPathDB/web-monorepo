import { boolean, intersection, partial, string, type, TypeOf } from 'io-ts';

export type Contact = TypeOf<typeof contact>;
export const contact = intersection([
  type({
    firstName: string,
    lastName: string,
  }),
  partial({
    middleName: string,
    isPrimary: boolean,
    email: string,
    affiliation: string,
    country: string,
  }),
]);

export const emptyContact = (): Contact => ({
  firstName: '',
  lastName: '',
});