import { SAMPLE_INFO_FIELD_NAME } from './rnaseq-rc-data-files';
import { ifDefined, ifNotEmpty, using } from '../ergonomics';
import { FileReferenceType, FileRefMap } from '../file-refs';
import { Possible } from '../types';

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
