import { RootState } from '@veupathdb/wdk-client/lib/Core/State/Types';
import { userPreferences } from '@veupathdb/wdk-client/lib/StoreModules/StepAnalysis/StepAnalysisSelectors';
import Lodash from 'lodash';
import * as Redux from 'react-redux';
import { useWorkspaceSelector } from '../../common/hooks';
import { Func } from '../../utils/types';
import { Fetch, Share } from './actions';
import { initialState, State } from './DatasetListStore';
import { FILTER_BY_PROJECT_PREF } from './project-filter';

export const useFilterByProjectPref = () =>
  Redux.useSelector<RootState, boolean>(
    state => userPreferences(state)?.global?.[FILTER_BY_PROJECT_PREF] === 'true'
  );

const useSelector = <T>(fn: Func<State, T>) =>
  useWorkspaceSelector(it => fn(it.datasetListView ?? initialState()));

const useFetchSelector = <T>(fn: Func<Fetch.State, T>) =>
  useSelector(({ fetchState }) => fn(fetchState));

export const useFetchState = () =>
  useFetchSelector(Lodash.identity<Fetch.State>);

export const useShareState = (): Share.State =>
  useSelector(({ shareState }) => shareState);
