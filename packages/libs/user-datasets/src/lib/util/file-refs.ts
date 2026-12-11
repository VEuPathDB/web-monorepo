import { FileInfo } from '@veupathdb/vdi-client';
import { Seq } from '@veupathdb/wdk-client/lib/Utils/IterableUtils';
import { IllegalStateError } from './errors';
import { Producer, ReadonlyRecord, Tuple } from './types';

export enum FileReferenceType {
  FileUpload,
  TextContent,
  RemoteReference,
}

export type FileRef = {
  readonly name: string;
  readonly toFile: Producer<File>;
} & (
  | {
      readonly type: FileReferenceType.FileUpload;
      readonly file: File;
    }
  | {
      readonly type: FileReferenceType.TextContent;
      readonly contentType: string;
      readonly content: string;
    }
  | { readonly type: FileReferenceType.RemoteReference }
);

export type FieldName = string;

export type FileRefList = ReadonlyArray<FileRef>;

/**
 * Mapping of input field name to selected files.
 */
export type FileRefMap = ReadonlyRecord<FieldName, FileRefList>;

const ofFile = (file: File): FileRef => ({
  file,
  name: file.name,
  type: FileReferenceType.FileUpload,
  toFile: () => file,
});

const ofExisting = (file: FileInfo): FileRef => ({
  name: file.fileName,
  type: FileReferenceType.RemoteReference,
  toFile: () => {
    throw new IllegalStateError('tried to use remote reference as upload file');
  },
});

const ofTextContent = (
  name: string,
  content: string,
  contentType: string = 'text/plain'
): FileRef => ({
  type: FileReferenceType.TextContent,
  name,
  contentType,
  content,
  toFile: () => new File([content], name, { type: contentType }),
});

const iterator = function* (
  map: FileRefMap
): Generator<Tuple<FieldName, FileRef>> {
  for (const [fieldName, fileList] of Object.entries(map)) {
    for (const file of fileList) {
      yield [fieldName, file];
    }
  }
};

export const FileRefs = {
  ofFile,
  ofTextContent,
  ofExisting,
  iterator,
  toFile: (it: FileRef) => it.toFile(),
  isNew: (it: FileRef) => it.type !== FileReferenceType.RemoteReference,
  flatten: (it: FileRefMap) => Object.values(it).flat(2),
} as const;
