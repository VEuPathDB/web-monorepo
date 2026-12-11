import { string, type, TypeOf } from 'io-ts';

export type DatasetDependency = TypeOf<typeof datasetDependency>;
export const datasetDependency = type({
  resourceIdentifier: string,
  resourceDisplayName: string,
  resourceVersion: string,
});
