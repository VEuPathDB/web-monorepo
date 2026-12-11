import { ReactNode } from 'react';
import { CoreInputConfigs } from './CoreInputConfigs';

export type DatasetFormVerbiage = {
  readonly formTitle: string;

  readonly afterUploadHelpText?: ReactNode;

  readonly formInputs?: CoreInputConfigs;
};
