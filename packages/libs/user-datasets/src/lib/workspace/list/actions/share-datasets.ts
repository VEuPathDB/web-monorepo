import { makeActionCreator } from '@veupathdb/wdk-client/lib/Utils/ActionCreatorUtils';
import { identity } from 'lodash';
import { DatasetId, vdiThunk, ShareOfferActions, ShareReceiptActions } from '../../../vdi';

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
  };

export const Action = makeActionCreator("ud/list/share", identity<State>);

export const shareDatasets = (
  datasetIds: ReadonlyArray<DatasetId>,
  targetUserIds: ReadonlyArray<number>,
) => [
  Action({ status: Status.Pending }),
  vdiThunk(async vdi => {
    const messages: Array<string> = [];

    for (const datasetId of datasetIds) {
      for (const userId of targetUserIds) {
        try {
          await vdi.putDatasetShareOffer(datasetId, userId, ShareOfferActions.Grant);
        } catch (e) {
          messages.push(String(e));
        }
      }
    }

    return messages.length > 0
      ? Action({ status: Status.Error, messages })
      : Action({ status: Status.Success });
  }),
];

export const unshareDatasets = (
  datasetIds: ReadonlyArray<DatasetId>,
  recipient: number,
) => [
  Action({ status: Status.Pending }),
  vdiThunk(async vdi => {
    const messages: Array<string> = [];

    for (const dataset of datasetIds) {
      try {
        await vdi.putDatasetShareReceipt(dataset, recipient, ShareReceiptActions.Reject);
      } catch (e) {
        messages.push(String(e));
      }
    }

    return messages.length > 0
      ? Action({ status: Status.Error, messages })
      : Action({ status: Status.Success });
  }),
];
