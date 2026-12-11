import { boolean, intersection, literal, partial, string, type, TypeOf, union } from 'io-ts';

export const PublicationTypes = {
  PubMedID: 'pmid',
  DOI: 'doi',
} as const;

export type PublicationType = TypeOf<typeof publicationType>;
export const publicationType = union([
  literal(PublicationTypes.PubMedID),
  literal(PublicationTypes.DOI),
]);

export type Publication = TypeOf<typeof datasetPublication>;
export const datasetPublication = intersection([
  type({
    identifier: string,
  }),
  partial({
    citation: string,
    type: publicationType,
    isPrimary: boolean,
  }),
]);

export const emptyPublication = (isPrimary?: boolean): Publication => ({ identifier: '', isPrimary });