import { EpicDependencies } from '@veupathdb/wdk-client/lib/Core/Store';
import { makeActionCreator } from '@veupathdb/wdk-client/lib/Utils/ActionCreatorUtils';
import { Question } from '@veupathdb/wdk-client/lib/Utils/WdkModel';
import { identity } from 'lodash';
import { getUserDatasetSearches } from '../../../Service/Datasets/getUserDatasetSearches';

export enum Status {
  NotStarted,
  Pending,
  Success,
  Error,
}

export type State =
  | { readonly status: Status.NotStarted | Status.Pending | Status.Error }
  | {
      readonly status: Status.Success;
      readonly searches: ReadonlyArray<Question>;
    };

export const Action = makeActionCreator(
  'ud/management/searches',
  identity<State>
);

export const fetchSearches = (datasetType: string) => [
  Action({ status: Status.Pending }),
  async ({ wdkService }: EpicDependencies) => {
    try {
      return Action({
        status: Status.Success,
        searches: await getUserDatasetSearches(wdkService, datasetType),
      });
    } catch (_) {
      return Action({ status: Status.Error });
    }
  },
];
