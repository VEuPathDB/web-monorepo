import Redux from 'react-redux';
import Lodash from 'lodash';

import { Fetch, Share, Update } from './actions';
import { State } from './DatasetListStoreModule';
import { Func, Nullable } from '../../Utils';
import { DatasetListEntry } from '../../vdi';

const useSelector = <T>(fn: Func<State, T>) =>
  Redux.useSelector(fn, Lodash.isEqual);

// region Fetch Action

const useFetchSelector = <T>(fn: Func<Fetch.State, T>) =>
  useSelector(({ fetchState }) => fn(fetchState));

export const useFetchState = () => useFetchSelector(Lodash.identity<Fetch.State>);

export const useDatasetList = (): Nullable<ReadonlyArray<DatasetListEntry>> =>
  useFetchSelector(
    fetch => fetch.status === Fetch.Status.Success
      ? fetch.datasets
      : null,
  );

// endregion Fetch Action

// region Share Action

export const useShareState = (): Share.State =>
  useSelector(({ shareState }) => shareState);

// endregion Share Action