import {
  DataTypeInfo,
  PartialDatasetType as DataType,
  VdiPluginInfo,
} from '@veupathdb/vdi-client';
import { isEmpty, partial } from 'lodash';
import {
  ClientDatasetTypeConfig,
  DatasetTypeConfig,
} from '../Common/Configuration';
import { takeIf, takeUnless, using } from './ergonomics';
import { Possible, Tuple } from './types';
import { requireValue } from './value-tests';

/**
 * Tests if two data partial data type representations represent the same data
 * type.
 *
 * This function specifically tests that the name/version values match, ignoring
 * any additional properties.
 */
const isSameDataType = (c1: DataType, c2: DataType): boolean =>
  c1.name === c2.name && c1.version === c2.version;

const stringifyDataType = ({ name, version }: DataType): string =>
  `${name}:${version}`;

const parseDataTypeString = (type: string): DataType =>
  using(
    requireValue(
      takeIf(type.split(':', 2), (parts) => parts.length === 2),
      () => `invalid dataset type string: ${type}`
    ),
    ([name, version]) => ({ name, version })
  );

export const DataTypes = {
  areSame: isSameDataType,
  stringify: stringifyDataType,
  parse: parseDataTypeString,
} as const;

export const findDatasetTypeConfig = (
  type: DataType,
  configs: ReadonlyArray<DatasetTypeConfig>
): Possible<DatasetTypeConfig> =>
  takeUnless(
    using(partial(isSameDataType, type), configs.filter),
    isEmpty
  )?.[0];

export const promoteTypeConfig = (
  clientDataType: ClientDatasetTypeConfig,
  plugins: ReadonlyArray<VdiPluginInfo>
): Possible<DatasetTypeConfig> => {
  const { name: clientTypeName, version: clientTypeVersion } = clientDataType;

  for (const plugin of plugins) {
    for (const vdiDataType of plugin.dataTypes) {
      if (
        clientTypeName === vdiDataType.name &&
        clientTypeVersion === vdiDataType.version
      ) {
        return { ...clientDataType, vdiConfig: vdiDataType, vdiPlugin: plugin };
      }
    }
  }

  // no matching data type found!
  return undefined;
};

export function* availableDataTypes(
  clientTypes: ReadonlyArray<ClientDatasetTypeConfig>,
  plugins: ReadonlyArray<VdiPluginInfo>
): Generator<ClientDatasetTypeConfig> {
  const serviceTypes = new Set<string>();

  for (const plugin of plugins) {
    for (const dt of plugin.dataTypes) {
      serviceTypes.add(stringifyDataType(dt));
    }
  }

  for (const type of clientTypes) {
    if (serviceTypes.has(stringifyDataType(type))) {
      yield type;
    }
  }
}

export function* promotedTypeConfigs(
  clientTypes: Iterable<ClientDatasetTypeConfig>,
  plugins: ReadonlyArray<VdiPluginInfo>
): Generator<DatasetTypeConfig> {
  const pluginIndex = new Map<string, Tuple<DataTypeInfo, VdiPluginInfo>>();

  for (const plugin of plugins) {
    for (const dt of plugin.dataTypes) {
      pluginIndex.set(stringifyDataType(dt), [dt, plugin]);
    }
  }

  for (const type of clientTypes) {
    const match = pluginIndex.get(stringifyDataType(type));

    if (match != null) {
      const [vdiConfig, vdiPlugin] = match;

      yield { ...type, vdiConfig, vdiPlugin };
    }
  }
}

export const filterAvailableDataTypes = (
  clientTypes: ReadonlyArray<ClientDatasetTypeConfig>,
  plugins: ReadonlyArray<VdiPluginInfo>
): Array<ClientDatasetTypeConfig> => {
  const serviceTypes = new Set<string>();

  for (const plugin of plugins) {
    for (const dt of plugin.dataTypes) {
      serviceTypes.add(stringifyDataType(dt));
    }
  }

  return clientTypes.filter((cdt) => serviceTypes.has(stringifyDataType(cdt)));
};
