import { useWorkspaceSelector } from '../../common/hooks';
import { initState, State } from './redux';

export const useFormState = () =>
  useWorkspaceSelector<State>(it => it.uploadForm ?? initState());
