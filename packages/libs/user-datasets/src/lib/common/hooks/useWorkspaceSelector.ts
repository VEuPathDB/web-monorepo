import { isEqual } from 'lodash';
import { useSelector } from 'react-redux';
import { StateSlice, StoreModuleKey, WorkspaceState } from '../../store';
import { Func } from '../../utils/types';

export const useWorkspaceSelector = <T>(fn: Func<WorkspaceState, T>) =>
  useSelector<StateSlice, T>(
    ({ [StoreModuleKey]: state }) => fn(state),
    isEqual
  );
