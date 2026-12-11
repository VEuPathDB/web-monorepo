import { NewDatasetResult, postDatasetResponse, PostDatasetResponse } from './post-dataset';

export type PutDatasetResponse = PostDatasetResponse;
export const putDatasetResponse = postDatasetResponse;
export type DatasetRevisionResult = NewDatasetResult;