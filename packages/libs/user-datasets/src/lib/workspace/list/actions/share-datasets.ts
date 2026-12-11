import {
  DatasetId,
  isVdiError,
  ServiceError,
  ShareOfferActions,
  ShareReceiptActions,
} from '@veupathdb/vdi-client';
import { makeActionCreator } from '@veupathdb/wdk-client/lib/Utils/ActionCreatorUtils';
import { identity } from 'lodash';
import { States, WriteActionState } from '../../../util/vdi';
import { vdiThunk } from '../../../vdi';

export type State = WriteActionState<ReadonlyArray<ServiceError>>;

export const Action = makeActionCreator('ud/list/share', identity<State>);

export const shareDatasets = (
  datasetIds: ReadonlyArray<DatasetId>,
  targetUserIds: ReadonlyArray<number>
) => [
  Action(States.Pending),
  vdiThunk(async (vdi) => {
    const messages: Array<ServiceError> = [];

    for (const datasetId of datasetIds) {
      for (const userId of targetUserIds) {
        const res = await vdi.putDatasetShareOffer(datasetId, userId, {
          action: ShareOfferActions.Grant,
        });
        if (isVdiError(res)) {
          messages.push(res);
        }
      }
    }

    return messages.length > 0
      ? Action(States.error(messages))
      : Action(States.Success);
  }),
];

export const unshareDatasets = (
  datasetIds: ReadonlyArray<DatasetId>,
  recipient: number
) => [
  Action(States.Pending),
  vdiThunk(async (vdi) => {
    const messages: Array<ServiceError> = [];

    for (const dataset of datasetIds) {
      const res = await vdi.putDatasetShareReceipt(dataset, recipient, {
        action: ShareReceiptActions.Reject,
      });
      if (isVdiError(res)) {
        messages.push(res);
      }
    }

    return messages.length > 0
      ? Action(States.error(messages))
      : Action(States.Success);
  }),
];
