import {
  PartialDatasetPostDetails,
  ServiceInformation,
} from '@veupathdb/vdi-client';
import { isEmpty } from 'lodash';
import { DatasetFormConfig } from '../../Common/Configuration';
import {
  FileRefMap,
  FileRefs,
  ifDefined,
  ifNotEmpty,
  newJMap,
  ReadonlyRecord,
  using,
} from '../../util';
import { getSamplesDescription } from '../Model/utility-types';
import {
  MANIFEST_NAME,
  SAMPLE_INFO_FIELD_NAME,
  SAMPLE_INFO_MAX_BYTES,
  utf8ByteLength,
} from '../utils/rnaseq-rc-data-files';

/**
 * Validate the upload form state, performing basic checks that the user has
 * performed all required client-side-only form steps before attempting an
 * upload.
 */
export const validateFormState = (
  dataFiles: FileRefMap,
  metadata: PartialDatasetPostDetails,
  {
    dataType: {
      vdiConfig: { allowedFileExtensions: allowed },
    },
    dependencies,
    prepareDataFiles,
  }: DatasetFormConfig,
  { features: { supportedArchiveTypes: archiveTypes } }: ServiceInformation
): ReadonlyRecord<string, ReadonlyArray<string>> => {
  const keyedErrors = newJMap<string, Array<string>>();

  if (dependencies?.required === true && isEmpty(metadata.dependencies)) {
    keyedErrors.set('$.details.dependencies', ['selection is required']);
  }

  ifNotEmpty(getSamplesDescription(dataFiles), (description) => {
    const descSize = utf8ByteLength(description);

    if (descSize > SAMPLE_INFO_MAX_BYTES) {
      keyedErrors.set(SAMPLE_INFO_FIELD_NAME, [
        `too long: ${descSize.toLocaleString()} bytes, maximum ${SAMPLE_INFO_MAX_BYTES.toLocaleString()}`,
      ]);
    }
  });

  // Only forms that generate a manifest (currently rnaseqrc, via
  // `prepareDataFiles`) reserve this name - other dataset types have no
  // reason to reject a file merely named "manifest.tsv".
  ifDefined(prepareDataFiles, () => {
    for (const [field, { name }] of FileRefs.iterator(dataFiles)) {
      if (name === MANIFEST_NAME) {
        keyedErrors.set(field, [
          `"${MANIFEST_NAME}" is a reserved name (used internally for the manifest) - please rename your file`,
        ]);
      }
    }
  });

  if (allowed.length > 0) {
    // An empty list means the backend "can't validate" and accepts anything;
    // mirror that rather than rejecting every file (as an empty list would
    // if compared with `.some`).

    for (const [field, { name }] of FileRefs.iterator(dataFiles)) {
      if (
        hasAllowedExtension(name, archiveTypes) ||
        hasAllowedExtension(name, allowed)
      )
        continue;

      keyedErrors
        .computeIfAbsent(field, () => [])
        .push(
          `"${name}" is not an accepted file type - permitted types are ${allowed.join(
            ', '
          )}`
        );
    }
  }

  return Object.fromEntries(keyedErrors.entries());
};

/**
 * True if `name` ends with one of `allowedExtensions`, case-insensitively.
 *
 * Exported so callers checking the same thing (form validation) share this
 * logic rather than keeping a second, independently-maintained copy that
 * could drift from this one.
 */
export const hasAllowedExtension = (
  name: string,
  allowedExtensions: ReadonlyArray<string>
): boolean =>
  using(name.toLowerCase(), (lower) =>
    allowedExtensions.some((ext) => lower.endsWith(ext.toLowerCase()))
  );
