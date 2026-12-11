import { Runnable } from '../../util';
import { DatasetFormConfig } from '../config';

export interface DatasetFormProps {
  readonly formConfig: DatasetFormConfig;

  readonly submit: Runnable;

  readonly openMetaImportModal: Runnable;
}
