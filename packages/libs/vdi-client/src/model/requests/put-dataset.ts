import { PatchDatasetRequest } from './patch-dataset';

export type PutDatasetRequestDetails = PatchDatasetRequest & {
  readonly origin: string;
  readonly revisionNote: string;
}

export type PutDatasetRequest = {
  readonly metadata: PutDatasetRequestDetails;
  readonly variablePropertiesFiles?: ReadonlyArray<File>;
  readonly documentFiles?: ReadonlyArray<File>;
} & (
  | { readonly dataUrl: string; }
  | { readonly dataFiles: ReadonlyArray<File>; }
  );
