import { boolean, intersection, number, partial, readonlyArray, string, type, TypeOf, union } from 'io-ts';
import { serverError } from '../container-core/server-error';
import { simpleError } from '../container-core/simple-errors';
import { completeDatasetType } from '../../common/dataset-type';
import { datasetStatusInfo } from '../../common/status-info';
import { partialUser } from '../../common/user-reference';
import { datasetId, stringArray, wdkUserId } from '../../common/utility-types';
import { datasetVisibility } from '../../common/visibility';

export type ListEntryShareUser = TypeOf<typeof shareUser>;
const shareUser = type({
  userId: wdkUserId,
  firstName: string,
  lastName: string,
  affiliation: string,
  accepted: boolean,
});

export type DatasetListEntry = TypeOf<typeof listEntry>;
const listEntry = intersection([
  type({
    created: string,
    datasetId: datasetId,
    fileCount: number,
    fileSizeTotal: number,
    installTargets: stringArray,
    name: string,
    origin: string,
    owner: partialUser,
    status: datasetStatusInfo,
    summary: string,
    type: completeDatasetType,
    visibility: datasetVisibility,
  }),
  partial({
    shares: readonlyArray(shareUser),
    description: string,
    originalId: string,
  }),
]);

export type GetDatasetListResponse = TypeOf<typeof getDatasetListResponse>;
export const getDatasetListResponse = union([
  simpleError,
  serverError,
  readonlyArray(listEntry),
]);