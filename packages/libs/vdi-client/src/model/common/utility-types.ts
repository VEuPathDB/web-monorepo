import {
  number,
  readonlyArray,
  string,
} from 'io-ts';


export const stringArray = readonlyArray(string);

export const wdkUserId = number;
export type WdkUserId = number;

export const datasetId = string;
export type DatasetId = string;

export const DatasetRootFiles = {
  Upload: 'upload',
  InstallReady: 'install',
  Metadata: 'vdi-meta.json',
  UploadErrors: 'upload-errors.json',
} as const;
export type DatasetRootFile = typeof DatasetRootFiles[keyof typeof DatasetRootFiles];