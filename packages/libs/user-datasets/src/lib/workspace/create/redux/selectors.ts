import { StateSlice, StoreModuleKey } from 'ud-store';

export const selectFormState = (state: StateSlice) =>
  state?.[StoreModuleKey]?.uploadForm;
