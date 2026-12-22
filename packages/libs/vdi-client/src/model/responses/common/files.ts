import { number, partial, readonlyArray, string, type, TypeOf } from 'io-ts';

export type FileInfo = TypeOf<typeof fileInfo>;
const fileInfo = type({
  fileName: string,
  fileSize: number,
});

export type ZipFileInfo = TypeOf<typeof zipInfo>;
const zipInfo = type({
  zipSize: number,
  contents: readonlyArray(fileInfo),
});

export type FileIndex = TypeOf<typeof fileIndex>;
export const fileIndex = partial({
  upload: zipInfo,
  install: zipInfo,
  documents: readonlyArray(fileInfo),
  datasetProperties: readonlyArray(fileInfo),
});
