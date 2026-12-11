import StoreModules from '@veupathdb/wdk-client/lib/StoreModules';
import { Action } from 'redux';
import * as UploadForm from '../workspace/create/store';
import * as datasetListView from '../workspace/list/DatasetListStore';
import * as managementView from '../workspace/manage/ManagementViewStore';
import { StateSlice, StoreModuleKey } from './types';

export const key = 'userDatasetDetail';

type WdkStoreModules = typeof StoreModules;

type ExpandedStoreModules = WdkStoreModules & {
  [StoreModuleKey]: {
    readonly key: typeof StoreModuleKey;
    readonly reduce: typeof reduce;
  };
};

export function wrapStoreModules(
  storeModules: WdkStoreModules
): ExpandedStoreModules {
  return {
    ...storeModules,
    [StoreModuleKey]: {
      key: StoreModuleKey,
      reduce,
    },
  };
}

export const reduce = (state: StateSlice, action: Action | any): StateSlice => {
  return {
    ...state,
    [StoreModuleKey]: {
      managementView: managementView.reduce(
        state[StoreModuleKey]?.managementView,
        action
      ),
      datasetListView: datasetListView.reduce(
        state[StoreModuleKey]?.datasetListView,
        action
      ),
      uploadForm: UploadForm.reduce(state[StoreModuleKey]?.uploadForm, action),
    },
  };
};
