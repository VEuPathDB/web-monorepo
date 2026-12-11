import { ifDefined, ifNotEmpty, Possible, using } from '../../utils';
import { FileRef, FileReferenceType, FileRefMap } from '../../utils/file-refs';
import { SAMPLE_INFO_FIELD_NAME } from '../utils/rnaseq-rc-data-files';

export function newUpdateUploads(state: FileRefMap): FileRefMap {
  const obj: Record<string, ReadonlyArray<FileRef>> = {};

  for (const [key, values] of Object.entries(state)) {
    const newValues = values.filter(
      (it) => it.type !== FileReferenceType.RemoteReference
    );

    if (newValues.length > 0) {
      obj[key] = newValues;
    }
  }

  return obj;
}

export const getSamplesDescription = (
  dataFiles: FileRefMap
): Possible<string> =>
  using(
    ifDefined(dataFiles[SAMPLE_INFO_FIELD_NAME], (files) =>
      ifNotEmpty(files, (it) => it[0])
    ),
    (it) =>
      it?.type === FileReferenceType.TextContent ? it.content : undefined
  );
