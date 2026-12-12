import { FileRef, FileReferenceType, FileRefMap } from '../../../utils';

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
