import { DatasetWorkspaceConfig } from '../config';

export const uploadsAllowed = (config: DatasetWorkspaceConfig): boolean =>
  config.baseDatasetTypeConfigs.length > 0;
