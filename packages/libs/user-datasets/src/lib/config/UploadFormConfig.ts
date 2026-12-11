import { ReactElement, ReactNode } from 'react';
import { Func, Producer } from '../util';

export type UploadConfig = {
  readonly renderOverride?: Func<ReactElement, ReactNode>;
  readonly helpText?: Producer<ReactNode>;
};
