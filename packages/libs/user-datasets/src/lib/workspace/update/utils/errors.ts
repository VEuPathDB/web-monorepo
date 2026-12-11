import { ServiceError } from '@veupathdb/vdi-client';
import { FormErrors } from '../../../Common/Forms/DatasetFormContext';

export const toUploadError = (e: Error | ServiceError) =>
  e instanceof Error ? FormErrors.app(e) : FormErrors.fromVdi(e);
