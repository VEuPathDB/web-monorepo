import { JSXElementConstructor } from 'react';
import { DependencyInputProps } from './DependencyInputProps';

export type DependenciesConfig = {
  readonly required: boolean;
  readonly renderInput: JSXElementConstructor<DependencyInputProps>;
};
