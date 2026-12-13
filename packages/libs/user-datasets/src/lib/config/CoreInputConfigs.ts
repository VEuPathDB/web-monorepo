import { ReactNode } from 'react';
import { Producer } from '../utils/types';

import { InputConfig } from './InputConfig';

export type CoreInputConfigs = {
  readonly name?: InputConfig;

  readonly summary?: InputConfig;

  readonly dependencies?: string;

  readonly datasetProperties?: {
    readonly label: ReactNode;
    readonly helpText?: Producer<ReactNode>;
  };

  readonly samplesDescription?: {
    readonly label: ReactNode;
    readonly helpText?: Producer<ReactNode>;
  };
};
