import { ValidationInfo } from '@veupathdb/vdi-client';
import { ReadonlyRecord } from '../types';

export function createValidationError(
  errors: ReadonlyRecord<string, ReadonlyArray<string>>
): ValidationInfo {
  return {
    general: [],
    byKey: errors,
  };
}
