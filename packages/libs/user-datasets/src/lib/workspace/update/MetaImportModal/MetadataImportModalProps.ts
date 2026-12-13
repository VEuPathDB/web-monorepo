import { DatasetId } from '@veupathdb/vdi-client';
import { Consumer, Runnable } from '../../../utils/types';

export interface MetadataImportModalProps {
  readonly isVisible: boolean;
  readonly hideModal: Runnable;

  readonly onDatasetSelect: Consumer<DatasetId>;
}
