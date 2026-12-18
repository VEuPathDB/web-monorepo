import * as io from 'io-ts';
import { stringArray } from '../common/utility-types';
import { serverError } from './container-core/server-error';
import { simpleError } from './container-core/simple-errors';

export type DataTypeInfo = io.TypeOf<typeof dataTypeInfo>;
const dataTypeInfo = io.type({
  name: io.string,
  version: io.string,
  category: io.string,
  maxFileSize: io.number,
  usesDataProperties: io.boolean,
  allowedFileExtensions: stringArray,
});

export type VdiPluginInfo = io.TypeOf<typeof pluginListItem>;
const pluginListItem = io.intersection([
  io.type({
    pluginName: io.string,
    dataTypes: io.readonlyArray(dataTypeInfo),
  }),
  io.partial({ installTargets: stringArray }),
]);

export type GetPluginListResponse = io.TypeOf<typeof getPluginListResponse>;
export const getPluginListResponse = io.union([
  io.array(pluginListItem),
  simpleError,
  serverError,
]);