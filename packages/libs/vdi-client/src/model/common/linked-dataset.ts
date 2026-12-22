import { boolean, string, type, TypeOf } from 'io-ts';

export type LinkedDataset = TypeOf<typeof linkedDataset>;

export const linkedDataset = type({
  datasetUri: string,
  sharesRecords: boolean,
});

export type PartialLinkedDataset = Partial<LinkedDataset>;
