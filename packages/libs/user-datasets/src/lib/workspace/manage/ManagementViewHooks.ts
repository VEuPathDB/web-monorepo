import { DatasetDetails } from '@veupathdb/vdi-client';

import Lodash from 'lodash';
import * as Redux from 'react-redux';
import { StateSlice, StoreModuleKey, WorkspaceState } from 'ud-store';

import { ifDefined, RequestStatus } from 'ud-utils';
import { Func, Possible } from 'ud-utils/types';
import { FetchDataset, FetchSearches } from './redux';
import * as MgmtStore from './redux/store';

type Selector<T> = Func<StateSlice, T>;
type MgmtSelector<T> = Func<MgmtStore.State, T>;

export const useReduxState = <T>(fn: Selector<T>): T =>
  Redux.useSelector(fn, Lodash.isEqual);

const useWorkspaceState = <T>(fn: Func<WorkspaceState, T>): T =>
  useReduxState(({ [StoreModuleKey]: state }) => fn(state));

export const useManagementViewState = <T>(fn: MgmtSelector<T>): T =>
  useWorkspaceState(({ managementView = MgmtStore.initState() }) =>
    fn(managementView)
  );

export const useCommunityUpdateState = () =>
  useManagementViewState(({ communityUpdate }) => communityUpdate);

export const useDatasetFetchState = (): FetchDataset.State =>
  useManagementViewState(({ fetchDataset }) => fetchDataset);

export const useDatasetSearchFetchState = (): FetchSearches.State =>
  useManagementViewState(({ fetchSearches }) => fetchSearches);
