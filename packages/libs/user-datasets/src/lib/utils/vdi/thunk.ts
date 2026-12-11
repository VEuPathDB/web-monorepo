import { findAuthorizationToken } from '@veupathdb/http-utils';
import { newVdiClient, VdiClient } from '@veupathdb/vdi-client';
import { EpicDependencies } from '@veupathdb/wdk-client/lib/Core/Store';
import { ActionThunk } from '@veupathdb/wdk-client/lib/Core/WdkMiddleware';
import { vdiServiceUrl } from '../../window-context';
import { BiFunc, Nullable, Tuple } from '../types';

export type VdiActionThunk<T> = BiFunc<VdiClient, EpicDependencies, Promise<T>>;

let cache: Tuple<number, Nullable<VdiClient>> = [0, null];

export const vdiThunk = <T>(thunk: VdiActionThunk<T>): ActionThunk<T, EpicDependencies> => {
  return async (deps) => {
    const user = await deps.wdkService.getCurrentUser();

    if (user.id !== cache[0]) {
      cache = [
        user.id,
        newVdiClient(vdiServiceUrl, findAuthorizationToken(user).value),
      ];
    }

    return thunk(cache[1]!, deps);
  };
};
