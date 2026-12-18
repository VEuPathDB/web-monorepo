import { FileInputConfig } from './FileInputConfig';
import { UploadConfig } from './UploadFormConfig';

export type FileUploadConfig = UploadConfig & {
  /**
   * Labelled data file inputs. Declaring two or more renders one input per
   * slot; otherwise the single default input is rendered.
   */
  readonly fileInputs?: ReadonlyArray<FileInputConfig>;
};
