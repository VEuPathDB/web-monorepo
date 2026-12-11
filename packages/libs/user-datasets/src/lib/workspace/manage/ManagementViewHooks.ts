import { DatasetDetails } from '@veupathdb/vdi-client';

import Lodash from 'lodash';
import Redux from 'react-redux';
import { StoreModuleKey } from '../../store';
import { StateSlice, WorkspaceState } from '../../store/types';

import { Func, ifDefined, Possible, RequestStatus } from '../../utils';
import { FetchDataset, FetchSearches } from './actions';
import * as MgmtStore from './ManagementViewStore';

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

export const useFetchedDataset = (): Possible<DatasetDetails> =>
  useManagementViewState(({ fetchDataset }) => ifDefined(
    fetchDataset,
    it => it.status === RequestStatus.Success ? it.result : undefined
  ));

export const useDatasetSearchFetchState = (): FetchSearches.State =>
  useManagementViewState(({ fetchSearches }) => fetchSearches);
