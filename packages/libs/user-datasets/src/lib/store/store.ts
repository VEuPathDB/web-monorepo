import StoreModules from '@veupathdb/wdk-client/lib/StoreModules';
import { Action } from 'redux';
import { emptyObject } from '../utils';
import * as UploadForm from '../workspace/create/redux';
import * as DatasetList from '../workspace/list/DatasetListStore';
import * as Management from '../workspace/manage/ManagementViewStore';
import { StoreModuleKey, WorkspaceState } from './types';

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

export const reduce = (state: WorkspaceState, action: Action | any): WorkspaceState => {
  const moduleState: WorkspaceState = state ?? emptyObject();

  return {
    ...state,
    managementView: Management.reduce(moduleState.managementView, action),
    datasetListView: DatasetList.reduce(moduleState.datasetListView, action),
    uploadForm: UploadForm.reduce(moduleState.uploadForm, action),
  };
};
