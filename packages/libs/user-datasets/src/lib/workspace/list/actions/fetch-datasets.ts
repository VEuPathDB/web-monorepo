import { DatasetListEntry, isNotVdiError } from '@veupathdb/vdi-client';
import { makeActionCreator } from '@veupathdb/wdk-client/lib/Utils/ActionCreatorUtils';
import { identity } from 'lodash';
import { ifDefined, using } from '../../../util';
import { ReadActionState, States } from '../../../util/vdi';
import { vdiThunk } from '../../../vdi';

export type State = ReadActionState<ReadonlyArray<DatasetListEntry>>;

export const Action = makeActionCreator('ud/list/fetch', identity<State>);

export const fetchDatasetList = (projectFilter?: string) => [
  Action(States.Pending),
  vdiThunk(async (vdi) =>
    using(
      await vdi.getDatasetList(
        ifDefined(projectFilter, (it) => ({ install_target: it }))
      ),
      (result) =>
        isNotVdiError(result)
          ? Action(States.success(result))
          : Action(States.error(result))
    )
  ),
];
