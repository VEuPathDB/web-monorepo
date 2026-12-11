import {
  PostDatasetDetails,
  PostDatasetRequest,
  PostDatasetResponse,
  VdiClient,
} from '@veupathdb/vdi-client';
import {
  Consumer,
  FileReferenceType,
  FileRefMap,
  FileRefs,
  ifDefined,
  ifPresent,
  Mutable,
} from '../../util';
import { sanitizeFileName } from '../utils/sanitization';
import { cleanDatasetDetails } from './payload-cleanup';

export type Uploads = {
  readonly metadata: PostDatasetDetails;
  readonly varPropsFiles?: FileRefMap;
  readonly documentFiles?: FileRefMap;
} & ({ readonly dataUrl: string } | { readonly dataFiles: FileRefMap });

export const newDatasetSubmission = (context: Uploads): PostDatasetRequest => {
  const entries: Mutable<Partial<PostDatasetRequest>> =
    'dataUrl' in context
      ? { dataUrl: context.dataUrl }
      : { dataFiles: convertFiles(context.dataFiles) };

  entries.metadata = context.metadata;
  entries.variablePropertiesFiles = ifPresent(
    context.varPropsFiles,
    convertFiles
  );

  return entries as PostDatasetRequest;
};

export type NewDatasetSubmission = {
  readonly service: VdiClient;

  readonly onProgress?: Consumer<number>;

  readonly details: PostDatasetDetails;

  readonly uploads: Uploads;
};

export const submitNewDataset = async ({
  service,
  details,
  uploads,
  ...req
}: NewDatasetSubmission): Promise<PostDatasetResponse> => {
  const data =
    'dataUrl' in uploads
      ? { dataUrl: uploads.dataUrl }
      : { dataFiles: convertFiles(uploads.dataFiles!) };

  const scrubbedDetails = cleanDatasetDetails(details);

  const onProgress = req.onProgress
    ? (cur: number, total: number) =>
        req.onProgress!(Math.floor((cur / total) * 100))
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
    onProgress
  );
};

const convertFiles = (files: FileRefMap): Array<File> => {
  const out = [];

  for (const [, file] of FileRefs.iterator(files))
    if (file.type !== FileReferenceType.RemoteReference)
      out.push(sanitizeFileName(file.toFile()));

  return out;
};
