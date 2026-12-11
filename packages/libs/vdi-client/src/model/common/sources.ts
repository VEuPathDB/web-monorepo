import { string, type, TypeOf } from 'io-ts';

export type DatasetSource = TypeOf<typeof datasetSource>;
export const datasetSource = type({
  url: string,
  version: string,
});

export const emptySource = (): DatasetSource => ({ url: '', version: '' });