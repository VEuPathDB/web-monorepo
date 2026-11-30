import { DatasetListEntry } from '../../../vdi';
import { makeActionCreator } from '@veupathdb/wdk-client/lib/Utils/ActionCreatorUtils';
import { identity } from 'lodash';
import { ifDefined } from '../../../Utils';
import { isNonErrorResponse, vdiThunk } from '../../../vdi/utils';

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
    | Status.Error
  ) }
  | {
    readonly status: Status.Success;
    readonly datasets: ReadonlyArray<DatasetListEntry>;
  }
  ;

export const Action = makeActionCreator("ud/list/fetch", identity<State>);

export const fetchDatasetList = (projectFilter?: string) => [
  Action({ status: Status.Pending }),
  vdiThunk(async vdi => {
    try {
      const result = await vdi.getDatasetList(ifDefined(projectFilter, it => ({ install_target: it })));

      return isNonErrorResponse(result)
        ? Action({ status: Status.Success, datasets: result })
        : Action({ status: Status.Error });
    } catch (e) {
      return Action({ status: Status.Error });
    }
  }),
];
