import { PostDatasetDetails, PostDatasetResponse, ProgressCallback, VdiClient } from '@veupathdb/vdi-client';
import { cleanDatasetDetails } from '../Service/Datasets/payload-cleanup';
import { sanitizeFileName } from '../Service/utils/sanitization';
import { Consumer, FileReferenceType, FileRefMap, FileRefs, ifDefined, Possible } from '../utils';
import { Uploads as UploadsInternal } from '../workspace/create/utils';

export type Uploads = UploadsInternal;

export type NewDatasetSubmission = {
  readonly service: VdiClient;

  readonly onProgress?: Consumer<number>;

  readonly uploads: Uploads;
};

/**
 * @deprecated
 */
export const submitNewDataset = async ({
  service,
  uploads,
  onProgress,
}: NewDatasetSubmission): Promise<PostDatasetResponse> => {
  const data = 'dataUrl' in uploads
    ? { dataUrl: uploads.dataUrl }
    : { dataFiles: convertFiles(uploads.dataFiles!) };

  const scrubbedDetails = cleanDatasetDetails(uploads.metadata);

  const progressCb: Possible<ProgressCallback> = onProgress
    ? (cur, total) => onProgress!(Math.floor((cur / total) * 100))
    : undefined;

  return service.postDataset(
    {
      ...data,
      // Payload should have been validated before getting here.  There's no
      // turning back now!
      metadata: scrubbedDetails as PostDatasetDetails,
      documentFiles: ifDefined(uploads.documentFiles, convertFiles),
      variablePropertiesFiles: ifDefined(uploads.varPropsFiles, convertFiles),
    },
    progressCb,
  );
};

const convertFiles = (files: FileRefMap): Array<File> => {
  const out = [];

  for (const [, file] of FileRefs.iterator(files))
    if (file.type !== FileReferenceType.RemoteReference)
      out.push(sanitizeFileName(file.toFile()));

  return out;
};
