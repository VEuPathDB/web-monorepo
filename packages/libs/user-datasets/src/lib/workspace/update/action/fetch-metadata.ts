import {
  DatasetDetails,
  DatasetId,
  isVdiError,
  ServiceError,
} from '@veupathdb/vdi-client';
import { ActionThunk } from '@veupathdb/wdk-client/lib/Core/WdkMiddleware';
import { makeActionCreator } from '@veupathdb/wdk-client/lib/Utils/ActionCreatorUtils';
import { identity } from 'lodash';
import * as Redux from 'redux';
import { ReadActionState, States, using } from '../../../util';
import { vdiThunk } from '../../../vdi';

export type State = ReadActionState<DatasetDetails, ServiceError | Error>;

export const Action = makeActionCreator(
  'ud/update/fetch-existing',
  identity<State>
);

export const fetchMetadata = (
  datasetId: DatasetId
): Array<Redux.Action | ActionThunk<any>> => [
  Action(States.Pending),
  vdiThunk(async (vdi) => {
    try {
      return using(await vdi.getDatasetDetails(datasetId), (res) =>
        Action(isVdiError(res) ? States.error(res) : States.success(res))
      );
    } catch (e) {
      console.error(e);
      return Action(
        States.error(e instanceof Error ? e : new Error(String(e)))
      );
    }
  }),
];
