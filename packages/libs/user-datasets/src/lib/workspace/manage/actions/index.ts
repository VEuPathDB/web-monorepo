import { InferAction } from '@veupathdb/wdk-client/lib/Utils/ActionCreatorUtils';
import * as Community from './set-public';
import * as Delete from './delete-dataset';
import * as FetchDataset from './fetch-dataset';
import * as FetchSearches from './fetch-searches';
import * as ShareOffer from './share-dataset';
import * as ShareReceive from './hide-share';

type Action =
  | InferAction<typeof Community.Action>
  | InferAction<typeof Delete.Action>
  | InferAction<typeof FetchDataset.Action>
  | InferAction<typeof FetchSearches.Action>
  | InferAction<typeof ShareOffer.Action>
  | InferAction<typeof ShareReceive.Action>
  ;

export { type Action, Community, FetchDataset, FetchSearches, Delete, ShareOffer, ShareReceive };
