import { ReactElement, ReactNode } from 'react';
import { Func, Producer } from '../utils/types';

export type UploadConfig = {
  readonly renderOverride?: Func<ReactElement, ReactNode>;
  readonly helpText?: Producer<ReactNode>;
};
