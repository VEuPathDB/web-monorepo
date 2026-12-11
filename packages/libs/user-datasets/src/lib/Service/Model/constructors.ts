import { ValidationInfo } from '@veupathdb/vdi-client';
import { ReadonlyRecord } from '../../utils';

export function createValidationError(
  errors: ReadonlyRecord<string, ReadonlyArray<string>>
): ValidationInfo {
  return {
    general: [],
    byKey: errors,
  };
}
