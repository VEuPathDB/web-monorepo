import { DatasetFormConfig } from '../../config';
import { Runnable } from '../../utils/types';

export type DatasetFormProps = {
  readonly formConfig: DatasetFormConfig;

  readonly submit: Runnable;

  readonly openMetaImportModal: Runnable;
};
