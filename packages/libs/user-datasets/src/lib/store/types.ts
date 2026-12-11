import { RootState } from '@veupathdb/wdk-client/lib/Core/State/Types';
import { State as UserDatasetListState } from '../workspace/list/DatasetListStore';
import { State as ManagementViewState } from '../workspace/manage/ManagementViewStore';
import { State as UploadFormState } from '../workspace/create/store';
import { State as UpdateFormState } from '../workspace/update/store';

export type WorkspaceState = {
  readonly managementView?: ManagementViewState;
  readonly uploadForm?: UploadFormState;
  readonly updateForm?: UpdateFormState;

  readonly datasetListView?: UserDatasetListState;
};

export const StoreModuleKey = 'userDatasetsWorkspace';

export type StateSlice = Pick<RootState, 'globalData'> & {
  readonly [StoreModuleKey]: WorkspaceState;
};
