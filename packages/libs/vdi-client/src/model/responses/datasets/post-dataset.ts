import { type, TypeOf, union } from 'io-ts';
import { errorUnion } from '../container-core/service-error-union';
import { datasetId } from '../../common/utility-types';

export type NewDatasetResult = TypeOf<typeof result>;
const result = type({ datasetId: datasetId });

export type PostDatasetResponse = TypeOf<typeof postDatasetResponse>;
export const postDatasetResponse = union([ errorUnion, result ]);
