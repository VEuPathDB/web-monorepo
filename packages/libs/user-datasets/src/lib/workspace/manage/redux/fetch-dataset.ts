import { DatasetDetails, DatasetId, isVdiError } from '@veupathdb/vdi-client';
import { makeActionCreator } from '@veupathdb/wdk-client/lib/Utils/ActionCreatorUtils';
import { identity } from 'lodash';
import { ReadActionState, States, using, vdiThunk } from '../../../utils';

export type State = ReadActionState<DatasetDetails>;

export const Action = makeActionCreator('ud/mgmt/fetch-dataset', identity<State>);

export const fetchDataset = (datasetId: DatasetId) => [
  Action(States.Pending),
  vdiThunk(async (vdi) => using(
    await vdi.getDatasetDetails(datasetId),
    result => Action(isVdiError(result)
      ? States.error(result)
      : States.success(result)),
  )),
];
