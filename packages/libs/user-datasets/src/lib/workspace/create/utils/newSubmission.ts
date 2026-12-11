import { PostDatasetDetails, PostDatasetRequest } from '@veupathdb/vdi-client';
import { sanitizeFileName } from '../../../Service/utils/sanitization';
import { FileReferenceType, FileRefMap, FileRefs, ifPresent, Mutable } from '../../../utils';

export type Uploads = {
  readonly metadata: PostDatasetDetails;
  readonly varPropsFiles?: FileRefMap;
  readonly documentFiles?: FileRefMap;
} & (
  | { readonly dataUrl: string }
  | { readonly dataFiles: FileRefMap }
);

export const newDatasetSubmission = (context: Uploads): PostDatasetRequest => {
  const entries: Mutable<Partial<PostDatasetRequest>> = 'dataUrl' in context
    ? { dataUrl: context.dataUrl }
    : { dataFiles: convertFiles(context.dataFiles) };

  entries.metadata = context.metadata;
  entries.variablePropertiesFiles = ifPresent(
    context.varPropsFiles,
    convertFiles
  );

  return entries as PostDatasetRequest;
};

const convertFiles = (files: FileRefMap): Array<File> => {
  const out = [];

  for (const [, file] of FileRefs.iterator(files))
    if (file.type !== FileReferenceType.RemoteReference)
      out.push(sanitizeFileName(file.toFile()));

  return out;
};
