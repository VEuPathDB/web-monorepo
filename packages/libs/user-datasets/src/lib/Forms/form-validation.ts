import { PartialDatasetPostDetails } from '@veupathdb/vdi-client';
import { isEmpty } from 'lodash';
import { RefObject } from 'react';
import { DatasetFormConfig } from '../config';

export function isDatasetFormValid(
  metadata: PartialDatasetPostDetails,
  config: DatasetFormConfig,
  uploadSection: RefObject<HTMLElement>
): boolean {
  const allInputsValid =
    uploadSection.current?.querySelectorAll(':invalid').length === 0;

  const noCustomErrors =
    uploadSection.current?.querySelectorAll('.invalid').length === 0;

  const missingDependencies =
    config.dependencies?.required === true && isEmpty(metadata.dependencies);

  return allInputsValid && noCustomErrors && !missingDependencies;
}
