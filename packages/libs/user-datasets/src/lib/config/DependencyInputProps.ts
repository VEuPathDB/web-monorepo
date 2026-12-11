import { DatasetDependency } from '@veupathdb/vdi-client';
import { Consumer } from '../utils';

export type DependencyInputProps = {
  readonly dependencies: ReadonlyArray<DatasetDependency>;
  readonly setDependencies: Consumer<ReadonlyArray<DatasetDependency>>;
};
