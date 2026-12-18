import { ServiceError } from '@veupathdb/vdi-client';
import { FormErrors } from '../../../common/forms';

export const toUploadError = (e: Error | ServiceError) =>
  e instanceof Error ? FormErrors.app(e) : FormErrors.fromVdi(e);
