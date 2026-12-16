import { DatasetDetails, DatasetType, Visibilities } from '@veupathdb/vdi-client';
import { isEqual } from 'lodash';
import { useCallback } from 'react';
import { useSelector } from 'react-redux';
import { StateSlice, StoreModuleKey } from 'ud-store';
import { ifPresent } from 'ud-utils';
import { Func, Possible } from 'ud-utils/types';
import { State as DatasetFetchState } from './fetch-dataset';
import { State as ShareState } from './share-dataset';

export type Selector<T> = Func<StateSlice, Possible<T>>;

export const managementViewSelector = (state: StateSlice) =>
  state?.[StoreModuleKey]?.managementView;
export const datasetDetailSelector = (state: StateSlice): Possible<DatasetDetails> =>
  state?.[StoreModuleKey]?.managementView?.datasetDetails;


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


export const selectType: Func<DatasetDetails, DatasetType> = it => it.type;
export const selectIsPublic: Func<DatasetDetails, boolean> = it => it.visibility === Visibilities.Public;

export const useDatasetDetails = <T>(fn: Func<DatasetDetails, T>): Possible<T> => {
  const selector = useCallback<Selector<T>>(
    state => ifPresent(dsDetailsSelector(state), fn),
    [fn]
  );

  return useSelector(selector, isEqual);
};