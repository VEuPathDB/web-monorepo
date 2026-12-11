import { EpicDependencies } from '@veupathdb/wdk-client/lib/Core/Store';
import { makeActionCreator } from '@veupathdb/wdk-client/lib/Utils/ActionCreatorUtils';
import { Question } from '@veupathdb/wdk-client/lib/Utils/WdkModel';
import { identity } from 'lodash';
import { getUserDatasetSearches } from '../../../Service/Datasets/getUserDatasetSearches';
import { ReadActionState, States, wrapError } from '../../../util';


export type State = ReadActionState<ReadonlyArray<Question>, Error>;

export const Action = makeActionCreator('ud/mgmt/fetch-searches', identity<State>);

export const fetchSearches = (datasetType: string) => [
  Action(States.Pending),
  async ({ wdkService }: EpicDependencies) => {
    try {
      return Action(States.success(await getUserDatasetSearches(wdkService, datasetType)));
    } catch (e) {
      return Action(States.error(wrapError(e)));
    }
  },
];
