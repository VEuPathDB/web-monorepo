import { PartialDatasetType } from '@veupathdb/vdi-client';
import { DataTypes, Func, requireValue, takeIf, Tuple } from '../../util';
import IllegalStateError from '../../util/IllegalStateError';
import { DatasetFormConfig, DatasetTypeConfig } from './index';

export type UploadFormPropConstructor = Func<
  DatasetTypeConfig,
  DatasetFormConfig
>;

export type UploadFormConfiguratorItem = Tuple<
  PartialDatasetType,
  UploadFormPropConstructor
>;

export type DatasetFormConfigurators =
  ReadonlyArray<UploadFormConfiguratorItem>;

export const configureFormProps = (
  dataType: DatasetTypeConfig,
  configs: DatasetFormConfigurators
): DatasetFormConfig =>
  requireValue(
    takeIf(
      configs.filter(([dt, _]) => DataTypes.areSame(dataType, dt)),
      (it) => it.length === 1
    ),
    () =>
      new IllegalStateError(
        'more than one data type configuration with the same name:version pair'
      )
  )[0][1](dataType);
