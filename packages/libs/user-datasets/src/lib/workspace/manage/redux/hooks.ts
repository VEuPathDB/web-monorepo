import { DatasetDetails } from '@veupathdb/vdi-client';
import { isEqual } from 'lodash';
import { useSelector } from 'react-redux';
import { StateSlice, StoreModuleKey } from 'ud-store';
import { Func, Possible } from 'ud-utils/types';
import { State as DatasetFetchState } from './fetch-dataset';
import { State as ShareState } from './share-dataset';

export type Selector<T> = Func<StateSlice, Possible<T>>;

export const managementViewSelector = (state: StateSlice) =>
  state?.[StoreModuleKey]?.managementView;


const shareStateSelector: Selector<ShareState> =
  state => managementViewSelector(state)?.shareDataset;

export const useShareState = () =>
  useSelector(shareStateSelector, isEqual);


const dsFetchSelector: Selector<DatasetFetchState> =
  state => managementViewSelector(state)?.fetchDataset;

export const useDatasetFetchState = (): Possible<DatasetFetchState> =>
  useSelector(dsFetchSelector, isEqual);


const dsDetailsSelector: Selector<DatasetDetails> =
  state => managementViewSelector(state)?.datasetDetails;

export const useDatasetDetails = (): Possible<DatasetDetails> =>
  useSelector(dsDetailsSelector, isEqual);
