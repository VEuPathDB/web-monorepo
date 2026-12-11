import {
  PartialDatasetPostDetails,
  ValidationInfo,
} from '@veupathdb/vdi-client';
import { projectId } from '../../config';
import { ReadonlyRecord } from '../../util';

export function defaultDatasetDetails(): PartialDatasetPostDetails {
  return {
    origin: 'direct-upload',
    visibility: 'private',
    installTargets: [projectId],
  };
}

export function createValidationError(
  errors: ReadonlyRecord<string, ReadonlyArray<string>>
): ValidationInfo {
  return {
    general: [],
    byKey: errors,
  };
}
