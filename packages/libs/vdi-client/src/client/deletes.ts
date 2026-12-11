import { union } from 'io-ts';
import { DatasetId } from '../model';
import { serverError } from '../model/responses/container-core/server-error';
import { simpleError } from '../model/responses/container-core/simple-errors';
import { Endpoints } from './api-urls';
import { VdiContext } from './context';
import { decode, Headers } from './utils';

export const deleteDataset = async (ctx: VdiContext, dataset: DatasetId) =>
  runDelete(ctx, Endpoints.dataset(ctx, dataset));

export const deleteDocument = async (ctx: VdiContext, dataset: DatasetId, file: string) =>
  runDelete(ctx, Endpoints.datasetDocument(ctx, dataset, file));

export const deleteVarProps = async (ctx: VdiContext, dataset: DatasetId, file: string) =>
  runDelete(ctx, Endpoints.datasetPropertiesFile(ctx, dataset, file));

const runDelete = async(ctx: VdiContext, endpoint: string) =>
  decode(union([simpleError, serverError]), window.fetch(endpoint, { method: 'DELETE', headers: Headers.forRead(ctx) }));
