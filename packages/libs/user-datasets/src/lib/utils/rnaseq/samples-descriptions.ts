import { FileReferenceType, FileRefMap, ifDefined, ifNotEmpty, SAMPLE_INFO_FIELD_NAME, using } from 'ud-utils';
import { Possible } from '../types';

export const getSamplesDescription = (dataFiles: FileRefMap): Possible<string> =>
  using(
    ifDefined(
      dataFiles[SAMPLE_INFO_FIELD_NAME],
      files => ifNotEmpty(files, it => it[0]),
    ),
    it => it?.type === FileReferenceType.TextContent ? it.content : undefined,
  );
