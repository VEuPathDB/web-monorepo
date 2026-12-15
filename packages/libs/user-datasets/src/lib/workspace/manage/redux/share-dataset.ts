import { DatasetId, isVdiError, ServiceError, ShareOfferActions, WdkUserId } from '@veupathdb/vdi-client';
import { makeActionCreator } from '@veupathdb/wdk-client/lib/Utils/ActionCreatorUtils';
import { toUnion, tryCatch } from 'fp-ts/TaskEither';
import { identity, isEmpty } from 'lodash';
import { States, using, WriteActionState, vdiThunk } from '../../../utils';

export type State = WriteActionState<ReadonlyArray<ServiceError | Error>>;
export const Action = makeActionCreator('ud/mgmt/share-dataset', identity<State>);

export const shareDataset = (datasetId: DatasetId, recipients: ReadonlyArray<WdkUserId>) => [
  Action(States.Pending),
  vdiThunk(async vdi => {
    const errors: Array<ServiceError | Error> = [];

    for (const recipient of recipients) {
      const res = await toUnion(tryCatch(
        () => vdi.putDatasetShareOffer(datasetId, recipient, { action: ShareOfferActions.Grant }),
        e => e instanceof Error ? e : new Error(String(e)),
      ))();

      if (isVdiError(res) || res instanceof Error)
        errors.push(res);
    }

    return isEmpty(errors) ? States.Success : States.error(errors);
  }),
];

export const unshareDataset = (datasetId: DatasetId, recipient: WdkUserId) => [
  Action(States.Pending),
  vdiThunk(async vdi =>
    using(
      await vdi.putDatasetShareOffer(datasetId, recipient, { action: ShareOfferActions.Revoke }),
      res => Action(isVdiError(res) ? States.error([res]) : States.Success),
    ),
  ),
];