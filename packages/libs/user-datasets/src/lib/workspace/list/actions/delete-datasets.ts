import Lodash from 'lodash';
import { makeActionCreator } from '@veupathdb/wdk-client/lib/Utils/ActionCreatorUtils';
import { DatasetId, vdiThunk } from '../../../vdi';

export enum Status {
  NotStarted,
  Pending,
  Success,
  Error,
}

export type State =
  | { readonly status: (
    | Status.NotStarted
    | Status.Pending
    | Status.Success
  ) }
  | {
    readonly status: Status.Error;
    readonly messages: ReadonlyArray<string>;
  }
  ;

export const Action = makeActionCreator("ud/list/delete", Lodash.identity<State>);

export const deleteDatasets = (datasetIds: Iterable<DatasetId>) => [
  Action({ status: Status.Pending }),
  vdiThunk(async vdi => {
    const messages: Array<string> = [];

    for (const datasetId of datasetIds) {
      try {
        await vdi.deleteDataset(datasetId);
      } catch (e) {
        messages.push(String(e));
      }
    }

    return messages.length > 0
      ? Action({ status: Status.Error, messages })
      : Action({ status: Status.Success });
  }),
];