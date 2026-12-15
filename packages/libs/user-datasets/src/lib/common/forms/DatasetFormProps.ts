import { DatasetFormConfig } from 'ud/config';
import { Runnable } from 'ud/utils/types';

export type DatasetFormProps = {
  readonly formConfig: DatasetFormConfig;

  readonly submit: Runnable;

  readonly openMetaImportModal: Runnable;
};
