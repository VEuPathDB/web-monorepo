import {
  transitionToInternalPage,
  Action as RouteAction,
} from '@veupathdb/wdk-client/lib/Actions/RouterActions';
import {
  ActionThunk,
  EmptyAction,
  emptyAction,
} from '@veupathdb/wdk-client/lib/Core/WdkMiddleware';

import { Action as CreatedAction } from '@veupathdb/wdk-client/lib/Utils/ActionCreatorUtils';

import { validateVdiCompatibleThunk } from '../Service';

import { FetchClientError } from '@veupathdb/http-utils';
import {
  InferAction,
  makeActionCreator,
} from '@veupathdb/wdk-client/lib/Utils/ActionCreatorUtils';

import {
  CommunityPromotionError,
  CommunityPromotionValidationError,
} from '../Components/Sharing/CommunityPromotionError';
import { Consumer } from '../Utils';
import { VdiCompatibleEpicDependencies } from '../vdi/utils/wdk-wrapping';
import { Question } from '@veupathdb/wdk-client/lib/Utils/WdkModel';
import { getUserDatasetSearches } from '../Service/Datasets/getUserDatasetSearches';
import {
  DatasetDetails,
  DatasetId,
  DatasetPatchRequest,
  ValidationErrorBody,
  VdiServiceMetadata,
  ServiceError,
  vdiThunk,
} from '../vdi';
import { ccStatusToHttpStatus, isNonErrorResponse } from '../vdi/utils';

export type Action =
  | DetailErrorAction
  | DetailLoadingAction
  | DetailReceivedAction
  | DetailRemoveErrorAction
  | DetailRemoveSuccessAction
  | DetailRemovingAction
  | DetailUpdateErrorAction
  | DetailUpdateSuccessAction
  | DetailUpdatingAction
  | ProjectFilterAction
  | SharingDatasetPendingAction
  | SharingSuccessAction
  | SharingModalOpenAction
  | SharingErrorAction
  | CommunityAction
  | ServiceMetaLoading
  | ServiceMetaReceived
  | SearchesReceivedAction;


//==============================================================================

export const DETAIL_LOADING = 'user-datasets/detail-loading';

export type DetailLoadingAction = {
  type: typeof DETAIL_LOADING;
  payload: {
    id: string;
  };
};

export function detailLoading(id: string): DetailLoadingAction {
  return {
    type: DETAIL_LOADING,
    payload: {
      id,
    },
  };
}

//==============================================================================

export const DETAIL_RECEIVED = 'user-datasets/detail-received';

export type DetailReceivedAction = {
  type: typeof DETAIL_RECEIVED;
  payload: {
    id: string;
    userDataset?: DatasetDetails;
  };
};

export function detailReceived(
  id: string,
  userDataset?: DatasetDetails
): DetailReceivedAction {
  return {
    type: DETAIL_RECEIVED,
    payload: {
      id,
      userDataset,
    },
  };
}

//==============================================================================

export const DETAIL_ERROR = 'user-datasets/detail-error';

export type DetailErrorAction = {
  type: typeof DETAIL_ERROR;
  payload: {
    error: FetchClientError;
  };
};

export function detailError(error: FetchClientError): DetailErrorAction {
  return {
    type: DETAIL_ERROR,
    payload: {
      error,
    },
  };
}

//==============================================================================

export const DETAIL_UPDATING = 'user-dataests/detail-updating';

export type DetailUpdatingAction = {
  type: typeof DETAIL_UPDATING;
  payload?: any;
};

export function detailUpdating(): DetailUpdatingAction {
  return {
    type: DETAIL_UPDATING,
  };
}

//==============================================================================

export const DETAIL_UPDATE_SUCCESS = 'user-datasets/detail-update-success';

export type DetailUpdateSuccessAction = {
  type: typeof DETAIL_UPDATE_SUCCESS;
  payload: {
    userDataset: DatasetDetails;
  };
};

export function detailUpdateSuccess(
  userDataset: DatasetDetails
): DetailUpdateSuccessAction {
  return {
    type: DETAIL_UPDATE_SUCCESS,
    payload: {
      userDataset,
    },
  };
}

//==============================================================================

export const DETAIL_UPDATE_ERROR = 'user-datasets/detail-update-error';

export type DetailUpdateErrorAction = {
  type: typeof DETAIL_UPDATE_ERROR;
  payload: {
    error: FetchClientError;
  };
};

export function detailUpdateError(
  error: FetchClientError
): DetailUpdateErrorAction {
  return {
    type: DETAIL_UPDATE_ERROR,
    payload: {
      error,
    },
  };
}

//==============================================================================

export const DETAIL_REMOVING = 'user-datasets/detail-removing';

export type DetailRemovingAction = {
  type: typeof DETAIL_REMOVING;
  payload?: any;
};

export function detailRemoving(): DetailRemovingAction {
  return {
    type: DETAIL_REMOVING,
  };
}

//==============================================================================

export const DETAIL_REMOVE_SUCCESS = 'user-datasets/detail-remove-success';

export type DetailRemoveSuccessAction = {
  type: typeof DETAIL_REMOVE_SUCCESS;
  payload: {
    datasetId: string;
  };
};

export function detailRemoveSuccess(
  datasetId: string
): DetailRemoveSuccessAction {
  return {
    type: DETAIL_REMOVE_SUCCESS,
    payload: {
      datasetId,
    },
  };
}

//==============================================================================

export const DETAIL_REMOVE_ERROR = 'user-datasets/detail-remove-error';

export type DetailRemoveErrorAction = {
  type: typeof DETAIL_REMOVE_ERROR;
  payload: {
    error: FetchClientError;
  };
};

export function detailRemoveError(
  error: FetchClientError
): DetailRemoveErrorAction {
  return {
    type: DETAIL_REMOVE_ERROR,
    payload: {
      error,
    },
  };
}

//==============================================================================

export const SHARING_DATASET_PENDING = 'user-datasets/sharing-dataset-pending';

export type SharingDatasetPendingAction = {
  type: typeof SHARING_DATASET_PENDING;
  payload: {
    sharingDatasetPending: boolean;
  };
};

export function updateSharingDatasetPending(
  sharingDatasetPending: boolean
): SharingDatasetPendingAction {
  return {
    type: SHARING_DATASET_PENDING,
    payload: {
      sharingDatasetPending,
    },
  };
}

//==============================================================================

export const SHARING_SUCCESS = 'user-datasets/sharing-success';

export type SharingSuccessAction = {
  type: typeof SHARING_SUCCESS;
  payload: {
    shareSuccessful: boolean | undefined;
  };
};

export function sharingSuccess(
  shareSuccessful: boolean | undefined
): SharingSuccessAction {
  return {
    type: SHARING_SUCCESS,
    payload: {
      shareSuccessful,
    },
  };
}

//==============================================================================

export const SHARING_ERROR = 'user-datasets/sharing-error';

export type SharingErrorAction = {
  type: typeof SHARING_ERROR;
  payload: {
    shareError: Error | undefined;
  };
};

export function sharingError(
  shareError: Error | undefined
): SharingErrorAction {
  return {
    type: SHARING_ERROR,
    payload: {
      shareError,
    },
  };
}

//==============================================================================

export const SHARING_MODAL_OPEN = 'user-datasets/sharing-modal-open-state';

export type SharingModalOpenAction = {
  type: typeof SHARING_MODAL_OPEN;
  payload: {
    sharingModalOpen: boolean;
  };
};

export function updateSharingModalState(
  sharingModalOpen: boolean
): SharingModalOpenAction {
  return {
    type: SHARING_MODAL_OPEN,
    payload: {
      sharingModalOpen,
    },
  };
}

//==============================================================================

export const PROJECT_FILTER =
  'user-datasets/project-filter-preference-received';

export type ProjectFilterAction = {
  type: typeof PROJECT_FILTER;
  payload: {
    filterByProject: boolean;
  };
};

export function projectFilter(filterByProject: boolean): ProjectFilterAction {
  return {
    type: PROJECT_FILTER,
    payload: {
      filterByProject,
    },
  };
}

//==============================================================================

export const METADATA_LOADING = 'user-datasets/service-meta-loading';

export interface ServiceMetaLoading {
  type: typeof METADATA_LOADING;
  payload?: any;
}

export function serviceMetaLoading(): ServiceMetaLoading {
  return {
    type: METADATA_LOADING,
  };
}

//==============================================================================

export const METADATA_RECEIVED = 'user-datasets/service-meta-received';

export interface ServiceMetaReceived {
  type: typeof METADATA_RECEIVED;
  payload: VdiServiceMetadata;
}

export function serviceMetaReceived(
  meta: VdiServiceMetadata
): ServiceMetaReceived {
  return {
    type: METADATA_RECEIVED,
    payload: meta,
  };
}

//==============================================================================

export const SEARCHES_RECEIVED = 'user-datasets/searches-received';

export interface SearchesReceivedAction {
  type: typeof SEARCHES_RECEIVED;
  payload: {
    userDatasetType: string;
    searches: Question[];
  };
}

export function searchesReceived(
  userDatasetType: string,
  searches: Question[]
): SearchesReceivedAction {
  return {
    type: SEARCHES_RECEIVED,
    payload: { userDatasetType, searches },
  };
}

/**
 * Loads the searches for a dataset type, bypassing the cached
 * `globalData.questions`. Dispatched when a dataset finishes installing, so
 * its searches can appear without a page reload.
 */
export function loadUserDatasetSearches(userDatasetType: string) {
  return validateVdiCompatibleThunk<SearchesReceivedAction>(({ wdkService }) =>
    getUserDatasetSearches(wdkService, userDatasetType).then((searches) =>
      searchesReceived(userDatasetType, searches)
    )
  );
}

//==============================================================================

// Community sharing actions. Note, these are using the `makeActionCreator` utility
// which reduces boilerplate dramatically.

export const updateDatasetCommunityVisibilityPending = makeActionCreator(
  'user-datasets/update-community-visibility-pending'
);

export const updateDatasetCommunityVisibilitySuccess = makeActionCreator(
  'user-datasets/update-community-visibility-success',
  (success?: boolean) => ({ success })
);

export const updateDatasetCommunityVisibilityError = makeActionCreator(
  'user-datasets/update-community-visibility-error',
  (errorMessage?: CommunityPromotionError) => ({ errorMessage })
);

type UpdateCommunityVisibilityThunkAction =
  | InferAction<typeof updateDatasetCommunityVisibilitySuccess>
  | InferAction<typeof updateDatasetCommunityVisibilityError>
  | DetailAction;

type CommunityAction =
  | InferAction<typeof updateDatasetCommunityVisibilityPending>
  | InferAction<typeof updateDatasetCommunityVisibilitySuccess>
  | InferAction<typeof updateDatasetCommunityVisibilityError>;

export function updateDatasetCommunityVisibility(
  datasetId: string,
  isVisibleToCommunity: boolean,
  onError?: Consumer<ValidationErrorBody>
): (
  | CreatedAction<
      'user-datasets/update-community-visibility-pending',
      undefined
    >
  | ActionThunk<
      UpdateCommunityVisibilityThunkAction,
      VdiCompatibleEpicDependencies
    >
)[] {
  return [
    updateDatasetCommunityVisibilityPending(),
    validateVdiCompatibleThunk<UpdateCommunityVisibilityThunkAction>(
      async ({ wdkService }) => {
        try {
          const validationErrors: CommunityPromotionValidationError[] = [];
          const serviceErrors: string[] = [];

          await wdkService.vdi.patchDatasetDetails(
            datasetId,
            {
              visibility: {
                value: isVisibleToCommunity ? 'public' : 'private',
              },
            },
            // on success
            undefined,
            // on validation error
            (response) => {
              if (onError) onError(response);
              else
                validationErrors.push({
                  datasetId,
                  general: response.errors.general,
                  byField: response.errors.byKey,
                });
            },
            // on misc error
            ({ message }) => {
              if (message) serviceErrors.push(message);
            }
          );

          if (validationErrors.length === 0 && serviceErrors.length === 0) {
            return [
              loadUserDatasetDetailWithoutLoadingIndicator(datasetId),
              updateDatasetCommunityVisibilitySuccess(),
            ];
          }

          return updateDatasetCommunityVisibilityError({
            serviceErrors,
            validationErrors,
          });
        } catch (error) {
          return updateDatasetCommunityVisibilityError({
            clientError: String(error),
          });
        }
      }
    ),
  ];
}

//==============================================================================

type DetailAction =
  | DetailLoadingAction
  | DetailReceivedAction
  | DetailErrorAction;
type DetailUpdateAction =
  | DetailUpdatingAction
  | DetailUpdateSuccessAction
  | DetailUpdateErrorAction;
type RemovalAction =
  | DetailRemovingAction
  | DetailRemoveSuccessAction
  | DetailRemoveErrorAction;
type ServiceMetaAction = ServiceMetaLoading | ServiceMetaReceived;


const ccErrorToFetchClientError = (response: ServiceError): FetchClientError =>
  new FetchClientError(
    response.message ?? response.status,
    ccStatusToHttpStatus(response.status),
  );

export const loadVdiServiceMetadataWithoutLoadingIndicator = () =>
  vdiThunk<ServiceMetaAction>(async vdi => {
    const result = await vdi.getServiceMetadata();

    if (isNonErrorResponse(result)) {
      return serviceMetaReceived(result);
    }

    throw ccErrorToFetchClientError(result);
  });

export const loadVdiServiceMetadata = () => [
  serviceMetaLoading(),
  loadVdiServiceMetadataWithoutLoadingIndicator(),
];

export const loadUserDatasetDetailWithoutLoadingIndicator = (id: DatasetId) =>
  vdiThunk<DetailAction>(async vdi => {
    try {
      const result = await vdi.getDatasetDetails(id);

      if (isNonErrorResponse(result)) {
        return detailReceived(id, result);
      }

      return detailError(new FetchClientError(
        result.message ?? result.status,
        ccStatusToHttpStatus(result.status)));
    } catch (e: any) {
      if (e instanceof FetchClientError) {
        return detailError(e);
      }

      throw e;
    }
  });

export function loadUserDatasetDetail(id: string) {
  return [detailLoading(id), loadUserDatasetDetailWithoutLoadingIndicator(id)];
}

export function shareUserDatasets(
  userDatasetIds: ReadonlyArray<DatasetId>,
  recipientUserIds: ReadonlyArray<number>,
) {
  // here we're making an array of objects to help facilitate the sharing of multiple datasets with multiple users
  const requests: { datasetId: string; recipientId: number }[] = [];
  for (const datasetId of userDatasetIds) {
    for (const recipientId of recipientUserIds) {
      requests.push({ datasetId, recipientId });
    }
  }
  return validateVdiCompatibleThunk<
    | DetailAction
    | SharingDatasetPendingAction
    | SharingSuccessAction
    | SharingErrorAction
  >(({ wdkService }) => [
    updateSharingDatasetPending(true),
    Promise.all(
      requests.map((req) =>
        wdkService.vdi.putDatasetShareOffer(
          req.datasetId,
          req.recipientId,
          'grant'
        )
      )
    ).then(() => {
      return [
        loadUserDatasetDetailWithoutLoadingIndicator(userDatasetIds[0]),
        sharingSuccess(true),
      ];
    }, sharingError),
    updateSharingDatasetPending(false),
  ]);
}

export function unshareUserDataset(
  userDatasetId: string,
  recipientUserId: number,
) {
  return validateVdiCompatibleThunk<
    DetailAction | SharingDatasetPendingAction | SharingErrorAction
  >(({ wdkService }) => [
    updateSharingDatasetPending(true),
    wdkService.vdi
      .putDatasetShareOffer(userDatasetId, recipientUserId, 'revoke')
      .then(() => {
        return loadUserDatasetDetailWithoutLoadingIndicator(userDatasetId);
      }, sharingError),
    updateSharingDatasetPending(false),
  ]);
}

export function updateUserDatasetDetail(
  original: DatasetDetails,
  updates: Partial<DatasetDetails>,
  patch: DatasetPatchRequest
) {
  return validateVdiCompatibleThunk<DetailUpdateAction>(({ wdkService }) => [
    detailUpdating(),
    wdkService.vdi
      .patchDatasetDetails(original.datasetId, patch)
      .then(
        () => detailUpdateSuccess({ ...original, ...updates }),
        detailUpdateError
      ),
  ]);
}

export function removeUserDataset(datasetId: string, redirectTo?: string) {
  return validateVdiCompatibleThunk<RemovalAction | EmptyAction | RouteAction>(
    ({ wdkService }) => [
      detailRemoving(),
      wdkService.vdi
        .deleteDataset(datasetId)
        .then(
          () => [
            detailRemoveSuccess(datasetId),
            typeof redirectTo === 'string'
              ? transitionToInternalPage(redirectTo)
              : emptyAction,
          ],
          detailRemoveError
        ),
    ]
  );
}
