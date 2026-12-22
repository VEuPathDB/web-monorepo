import { ReactElement, ReactNode } from 'react';
import { FileRefMap } from '../utils';
import { Func, Possible, UnaryFunc } from '../utils/types';
import { DataInputConfig } from './DataInputConfig';
import { DatasetCharacteristicsFormSectionConfig } from './DatasetCharacteristicsFormSectionConfig';
import { DatasetFormVerbiage } from './DatasetFormVerbiage';
import { DatasetTypeConfig } from './DatasetTypeConfig';
import { DependenciesConfig } from './DependenciesConfig';

export type DatasetFormConfig<
  T extends Possible<DatasetTypeConfig> = DatasetTypeConfig
> = {
  readonly verbiage: DatasetFormVerbiage;

  readonly dataType: T;

  readonly dataInputConfig: DataInputConfig;

  /**
   * Optional function to override or augment the default file input field react
   * element.
   *
   * The override function will be passed the default file input element which
   * may be wrapped or replaced entirely.
   */
  readonly overrideFileInput?: Func<ReactElement, ReactNode>;

  readonly dependencies?: DependenciesConfig;

  readonly datasetCharacteristics?: DatasetCharacteristicsFormSectionConfig;

  /**
   * Enable the "Organism Details" section and functionality in dataset forms.
   *
   * "Organism Details" in the user facing forms maps to `experimentalOrganism`
   * in VDI.
   */
  readonly enableExperimentalOrganism?: boolean;

  /**
   * Optional hook assembling the final set of files sent to VDI as `dataFile`
   * parts. Return value replaces `uploads.dataFiles`. Filenames arrive already
   * sanitized.
   *
   * May throw, but only as a backstop: everything it rejects is also caught by
   * the form's own validation, which reports inline against the offending
   * field. A throw here means a validation gap and surfaces as a generic
   * submit error.
   */
  readonly prepareDataFiles?: UnaryFunc<FileRefMap>;
};
