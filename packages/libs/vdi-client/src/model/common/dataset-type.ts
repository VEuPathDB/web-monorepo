import * as io from 'io-ts';

export type PartialDatasetType = {
  readonly name: string;
  readonly version: string;
};

export type DatasetType = io.TypeOf<typeof completeDatasetType>;
export const completeDatasetType = io.type({
  name: io.string,
  version: io.string,
  category: io.string,
});