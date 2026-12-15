import { DatasetId, isVdiError, ShareReceiptActions, WdkUserId } from '@veupathdb/vdi-client';
import { makeActionCreator } from '@veupathdb/wdk-client/lib/Utils/ActionCreatorUtils';
import { identity } from 'lodash';
import { States, using, WriteActionState, vdiThunk } from '../../../utils';

export type State = WriteActionState;
export const Action = makeActionCreator('ud/mgmt/hide-share', identity<State>);

export const hideShare = (datasetId: DatasetId, recipient: WdkUserId) => [
  Action(States.Pending),
  vdiThunk(async vdi => using(
    await vdi.putDatasetShareReceipt(datasetId, recipient, { action: ShareReceiptActions.Reject }),
    res => Action(isVdiError(res) ? States.error(res) : States.Success)
  )),
];