import { useWorkspaceSelector } from '../../common/hooks';
import { Possible } from '../../util';
import { State } from './store';

export const useFormState = () =>
  useWorkspaceSelector<Possible<State>>((it) => it.uploadForm);
