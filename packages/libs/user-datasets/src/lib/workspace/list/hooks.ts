import Redux from 'react-redux';
import Lodash from 'lodash';

import { Fetch, Share } from './actions';
import { State } from './DatasetListStoreModule';
import { Func } from '../../Utils';
import { userPreferences } from '@veupathdb/wdk-client/lib/StoreModules/StepAnalysis/StepAnalysisSelectors';
import { RootState } from '@veupathdb/wdk-client/lib/Core/State/Types';
import { FILTER_BY_PROJECT_PREF } from '../../Utils/project-filter';

export const useFilterByProjectPref = () => Redux.useSelector<RootState, boolean>(
  state => userPreferences(state)?.global?.[FILTER_BY_PROJECT_PREF] === "true",
);

const useSelector = <T>(fn: Func<State, T>) =>
  Redux.useSelector(fn, Lodash.isEqual);

const useFetchSelector = <T>(fn: Func<Fetch.State, T>) =>
  useSelector(({ fetchState }) => fn(fetchState));

export const useFetchState = () => useFetchSelector(Lodash.identity<Fetch.State>);

export const useShareState = (): Share.State =>
  useSelector(({ shareState }) => shareState);
