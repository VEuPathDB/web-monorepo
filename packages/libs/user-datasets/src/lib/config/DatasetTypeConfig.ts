import { DataTypeInfo, VdiPluginInfo } from '@veupathdb/vdi-client';
import { ClientDatasetTypeConfig } from './ClientDatasetTypeConfig';

export type DatasetTypeConfig = ClientDatasetTypeConfig & {
  /**
   * VDI service's configuration for the data type.
   */
  vdiConfig: DataTypeInfo;

  /**
   * Configuration of the VDI service plugin that handles this data type.
   */
  vdiPlugin: VdiPluginInfo;
};
