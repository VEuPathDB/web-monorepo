import { DatasetDependency } from '@veupathdb/vdi-client';
import { Consumer } from '../utils/types';

export type DependencyInputProps = {
  readonly dependencies: ReadonlyArray<DatasetDependency>;
  readonly setDependencies: Consumer<ReadonlyArray<DatasetDependency>>;
};
