import { ReactNode } from 'react';
import { DataFileInputProps } from '../common/components/form-sections/root-details/DataFileInput';
import { BiFunc, Producer } from '../utils/types';

/**
 * One data file input. Position in `slots` maps to position in `dataFiles`.
 */
export type FileInputConfig = {
  readonly label: string;

  readonly required?: boolean;

  readonly buttonText?: string;

  /**
   * `accept` attribute override. Defaults to the data type's extensions.
   */
  readonly accept?: string;

  /**
   * Optional function used to override the base `DataFileInputProps` values.
   *
   * Function will be passed the current input props in addition to the full
   * array of all input prop objects.
   */
  readonly configOverride?: BiFunc<
    DataFileInputProps,
    ReadonlyArray<DataFileInputProps>,
    DataFileInputProps
  >;

  readonly helpText?: Producer<ReactNode>;
};
