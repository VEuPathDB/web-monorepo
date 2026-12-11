import { DatasetId, isVdiError } from '@veupathdb/vdi-client';
import { makeActionCreator } from '@veupathdb/wdk-client/lib/Utils/ActionCreatorUtils';
import { identity } from 'lodash';
import { States, using, WriteActionState, vdiThunk } from '../../../utils';

export type State = WriteActionState;

export const Action = makeActionCreator('ud/mgmt/delete', identity<State>);

export const deleteDataset = (dataset: DatasetId) => [
  Action(States.Pending),
  vdiThunk(async vdi => using(
    await vdi.deleteDataset(dataset),
    res => isVdiError(res) ? Action(States.error(res)) : Action(States.Success),
  )),
];
