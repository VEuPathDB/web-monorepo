import { FetchClientError } from '@veupathdb/http-utils';
import { DatasetDetails, ServiceError } from '@veupathdb/vdi-client';
import {
  Action,
  DETAIL_UPDATING,
  DETAIL_UPDATE_SUCCESS,
  DETAIL_UPDATE_ERROR,
  SEARCHES_RECEIVED,
} from '../Actions/UserDatasetsActions';

import { CommunityPromotionError } from '../Components/Sharing/CommunityPromotionError';
import { Question } from '@veupathdb/wdk-client/lib/Utils/WdkModel';

export const key = 'userDatasetDetail';

/**
 * If isLoading is false, and resource is undefined,
 * then assume the user dataset does not exist
 */
export type UserDatasetEntry = {
  isLoading: boolean;
  resource?: DatasetDetails;
};

export interface State {
  userDatasetDetails?: UserDatasetEntry;
  userDatasetUpdating: boolean;
  userDatasetLoading: boolean;
  userDatasetRemoving: boolean;
  sharingModalOpen: boolean;
  sharingDatasetPending: boolean;
  loadError?: FetchClientError;
  updateError?: ServiceError;
  removalError?: FetchClientError;
  shareError: Error | undefined;
  shareSuccessful: boolean | undefined;
  updateDatasetCommunityVisibilityPending: boolean;
  updateDatasetCommunityVisibilitySuccess: boolean;
  updateDatasetCommunityVisibilityError: undefined | CommunityPromotionError;
  /**
   * Searches fetched fresh on install, tagged with the dataset type they were
   * fetched for. Preferred over the cached globalData.questions — which
   * cannot contain a dataset installed during this session — but only when
   * userDatasetType matches the dataset currently being viewed; otherwise
   * these are leftover searches from a different dataset type and must be
   * ignored in favor of the questionMap fallback.
   */
  userDatasetSearches?: {
    userDatasetType: string;
    searches: Question[];
  };
}

const initialState: State = {
  userDatasetLoading: false,
  userDatasetUpdating: false,
  userDatasetRemoving: false,
  sharingModalOpen: false,
  sharingDatasetPending: false,
  shareError: undefined,
  shareSuccessful: undefined,
  updateDatasetCommunityVisibilityError: undefined,
  updateDatasetCommunityVisibilityPending: false,
  updateDatasetCommunityVisibilitySuccess: false,
};

/**
 * Stores a map of userDatasets by id. By not storing the current userDataset,
 * we avoid race conditions where the DATASET_DETAIL_RECEIVED actions are
 * dispatched in a different order than the corresponding action creators are
 * invoked.
 */
export function reduce(state: State = initialState, action: Action): State {
  switch (action.type) {
    case DETAIL_UPDATING:
      return {
        ...state,
        userDatasetUpdating: true,
        updateError: undefined,
      };

    case DETAIL_UPDATE_SUCCESS:
      return {
        ...state,
        userDatasetUpdating: false,
        userDatasetDetails: {
          isLoading: false,
          resource: action.payload.userDataset,
        },
      };

    case DETAIL_UPDATE_ERROR:
      return {
        ...state,
        userDatasetUpdating: false,
        updateError: action.payload.error,
      };

    case DETAIL_REMOVE_ERROR:
      return {
        ...state,
        userDatasetRemoving: false,
        removalError: action.payload.error,
      };

    case SHARING_SUCCESS:
      return {
        ...state,
        sharingDatasetPending: false,
        shareSuccessful: action.payload.shareSuccessful,
      };

    case SHARING_MODAL_OPEN:
      return {
        ...state,
        sharingModalOpen: action.payload.sharingModalOpen,
      };

    case SHARING_DATASET_PENDING:
      return {
        ...state,
        sharingDatasetPending: action.payload.sharingDatasetPending,
      };

    case SHARING_ERROR:
      return {
        ...state,
        sharingDatasetPending: false,
        shareError: action.payload.shareError,
      };

    case SEARCHES_RECEIVED:
      return {
        ...state,
        userDatasetSearches: {
          userDatasetType: action.payload.userDatasetType,
          searches: action.payload.searches,
        },
      };

    default:
      return state;
  }
}
