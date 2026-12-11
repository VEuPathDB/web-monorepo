import { InferAction } from '@veupathdb/wdk-client/lib/Utils/ActionCreatorUtils';
import * as Community from './set-public';
import * as FetchDataset from './fetch-dataset';
import * as FetchSearches from './fetch-searches';

type Action =
  | InferAction<typeof Community.Action>
  | InferAction<typeof FetchDataset.Action>
  | InferAction<typeof FetchSearches.Action>;

export { type Action, Community, FetchDataset, FetchSearches };
