import { StateSlice, StoreModuleKey } from '../../../store';

export const selectFormState = (state: StateSlice) =>
  state?.[StoreModuleKey]?.uploadForm;
