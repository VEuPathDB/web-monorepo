import { intersection, literal, partial, readonlyArray, string, type, TypeOf, union } from 'io-ts';
import { stringArray } from './utility-types';

// region Import

export const ImportStatusCodes = {
  Queued: 'queued',
  InProgress: 'in-progress',
  Complete: 'complete',
  Invalid: 'invalid',
  Failed: 'failed',
} as const;

export type ImportStatusCode = TypeOf<typeof datasetImportStatus>;
const datasetImportStatus = union([
  literal(ImportStatusCodes.Queued),
  literal(ImportStatusCodes.InProgress),
  literal(ImportStatusCodes.Complete),
  literal(ImportStatusCodes.Invalid),
  literal(ImportStatusCodes.Failed),
]);

export type ImportStatusInfo = TypeOf<typeof importDetails>;
const importDetails = intersection([
  type({ status: datasetImportStatus }),
  partial({ messages: stringArray }),
]);

// endregion Import

// region Install

export const InstallStatusCodes = {
  Running: 'running',
  Complete: 'complete',
  FailedValidation: 'failed-validation',
  FailedInstallation: 'failed-installation',
  ReadyForReinstall: 'ready-for-reinstall',
  MissingDependency: 'missing-dependency',
} as const;

export type InstallStatusCode = TypeOf<typeof installStatus>;
const installStatus = union([
  literal(InstallStatusCodes.Running),
  literal(InstallStatusCodes.Complete),
  literal(InstallStatusCodes.FailedValidation),
  literal(InstallStatusCodes.FailedInstallation),
  literal(InstallStatusCodes.ReadyForReinstall),
  literal(InstallStatusCodes.MissingDependency),
]);

export type InstallStatusEntry = TypeOf<typeof installStatusEntry>;
const installStatusEntry = intersection([
  type({ status: installStatus }),
  partial({ messages: stringArray }),
]);

export type InstallStatusInfo = TypeOf<typeof installStatusMap>;
const installStatusMap = intersection([
  type({
    installTarget: string,
    meta: installStatusEntry,
  }),
  partial({ data: installStatusEntry }),
]);

// endregion Install

// region Upload

export const UploadStatusCodes = {
  Running: 'running',
  Success: 'success',
  Rejected: 'rejected',
  Failed: 'failed',
} as const;

export type UploadStatusCode = TypeOf<typeof uploadStatusCode>;
const uploadStatusCode = union([
  literal(UploadStatusCodes.Running),
  literal(UploadStatusCodes.Success),
  literal(UploadStatusCodes.Rejected),
  literal(UploadStatusCodes.Failed),
]);

export type UploadStatusInfo = TypeOf<typeof datasetUploadStatusInfo>;
const datasetUploadStatusInfo = intersection([
  type({ status: uploadStatusCode }),
  partial({ message: string }),
]);

// endregion Upload

export type StatusInfo = TypeOf<typeof datasetStatusInfo>;
export const datasetStatusInfo = intersection([
  type({ upload: datasetUploadStatusInfo }),
  partial({
    import: importDetails,
    install: readonlyArray(installStatusMap),
  }),
]);
