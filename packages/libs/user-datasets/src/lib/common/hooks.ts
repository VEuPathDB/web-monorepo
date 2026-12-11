import { isEqual } from 'lodash';
import { useSelector } from 'react-redux';
import { StoreModuleKey } from '../StoreModules';
import { StateSlice, WorkspaceState } from '../StoreModules/types';
import { Func } from '../util';

export const useWorkspaceSelector = <T>(fn: Func<WorkspaceState, T>) =>
  useSelector<StateSlice, T>(
    ({ [StoreModuleKey]: state }) => fn(state),
    isEqual
  );
