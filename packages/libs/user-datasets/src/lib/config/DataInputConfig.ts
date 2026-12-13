import { ReactNode } from 'react';
import { Producer } from '../utils/types';
import { FileUploadConfig } from './FileUploadConfig';
import { UrlUploadConfig } from './UrlUploadConfig';

export type DataInputConfig = {
  readonly byFile?: FileUploadConfig;

  readonly byUrl?: UrlUploadConfig;

  // TODO: is this needed?  It was unused in the previous iteration of the
  //       vdi-based user dataset upload form, but it is not clear whether this
  //       was a planned feature or a defunct feature.
  readonly byResult?: any;

  readonly helpText?: Producer<ReactNode>;
};
