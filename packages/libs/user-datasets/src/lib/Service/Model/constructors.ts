import { ValidationInfo } from '@veupathdb/vdi-client';
import { ReadonlyRecord } from '../../util';

export function createValidationError(
  errors: ReadonlyRecord<string, ReadonlyArray<string>>
): ValidationInfo {
  return {
    general: [],
    byKey: errors,
  };
}
