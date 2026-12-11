import { DatasetFormConfigurators, DatasetTypeConfig } from '../config';

export interface DatasetFormControllerConfig {
  readonly formConfigs: DatasetFormConfigurators;
  readonly datasetTypes: ReadonlyArray<DatasetTypeConfig>;
}
