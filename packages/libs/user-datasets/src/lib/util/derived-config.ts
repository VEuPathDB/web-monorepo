import { DatasetWorkspaceConfig } from '../Common/Configuration';

export const uploadsAllowed = (config: DatasetWorkspaceConfig): boolean =>
  config.baseDatasetTypeConfigs.length > 0;
