import { EpicDependencies } from '@veupathdb/wdk-client/lib/Core/Store';
import VdiService from '../VdiService';
import { validateVdiCompatibleThunk } from './wdk-wrapping';

export type VdiActionThunk<T> = (vdi: VdiService, wdk: EpicDependencies) => Promise<T>;

export const vdiThunk = <T>(thunk: VdiActionThunk<T>) =>
  validateVdiCompatibleThunk(deps => thunk(deps.wdkService.vdi, deps));