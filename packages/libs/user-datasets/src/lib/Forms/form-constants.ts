import { PostRequestFields } from '@veupathdb/vdi-client';
import { JsonPathBuilder } from '../../util';

/**
 * JSON-Path field name for HTML file inputs representing dataset data files.
 */
export const FIELD_NAME_DATA_FILE = JsonPathBuilder.Root.append(
  PostRequestFields.DataFiles
);

/**
 * JSON-Path field name for HTML file inputs representing dataset supplementary
 * documents.
 */
export const FIELD_NAME_DOC_FILE = JsonPathBuilder.Root.append(
  PostRequestFields.DocumentFile
);

/**
 * JSON-Path field name for HTML file inputs representing dataset data
 * properties or annotation files.
 */
export const FIELD_NAME_DATA_PROP_FILE = JsonPathBuilder.Root.append(
  PostRequestFields.DataPropsFiles
);

export const FIELD_NAME_SAMPLE_INFO =
  JsonPathBuilder.Root.append('samplesDescription');
