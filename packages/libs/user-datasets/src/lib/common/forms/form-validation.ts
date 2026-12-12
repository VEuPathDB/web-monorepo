import { PartialDatasetPostDetails } from '@veupathdb/vdi-client';
import { isEmpty } from 'lodash';
import { RefObject } from 'react';
import { DatasetFormConfig } from '../../config';
import { isNonEmpty } from '../../utils';

export const isDatasetFormValid = (
  metadata: PartialDatasetPostDetails,
  config: DatasetFormConfig,
  { current: form }: RefObject<HTMLElement>
): boolean => {
  const allInputsValid = isNonEmpty(form?.querySelectorAll(':invalid'));

  const noCustomErrors = isNonEmpty(form?.querySelectorAll('.invalid'));

  const missingDependencies = config.dependencies?.required === true
    && isEmpty(metadata.dependencies);

  return allInputsValid && noCustomErrors && !missingDependencies;
};
