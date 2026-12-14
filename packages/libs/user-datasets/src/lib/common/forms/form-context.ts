import {
  ErrorCodes,
  PartialDatasetPostDetails,
  ServiceError,
  ValidationInfo,
  vdiErrorToHttpCode,
} from '@veupathdb/vdi-client';
import { noop } from 'lodash';
import { createContext, useContext } from 'react';
import { emptyObject, FileRefMap, using } from '../../utils';
import { Consumer, Func } from '../../utils/types';

export enum FormErrorType {
  UserError,
  ApplicationError,
}

type DatasetFormUserError = {
  readonly type: FormErrorType.UserError;
  readonly errors: ReadonlyArray<string> | ValidationInfo;
};

export type DatasetFormError =
  | DatasetFormUserError
  | {
      readonly type: FormErrorType.ApplicationError;
      readonly errors: ReadonlyArray<string>;
    };

const appError = (
  it: string | ReadonlyArray<string> | Error | ReadonlyArray<Error>
): DatasetFormError => {
  let errors: Array<string>;

  if (it instanceof Error) errors = [it.message];
  else if (typeof it === 'string') errors = [it];
  else errors = it.map((e) => (e instanceof Error ? e.message : e));

  return { type: FormErrorType.ApplicationError, errors };
};

const userError = (
  it: string | ReadonlyArray<string> | ValidationInfo
): DatasetFormError => ({
  type: FormErrorType.UserError,
  errors: typeof it === 'string' ? [it] : it,
});

const fromVdi = (it: ServiceError): DatasetFormError => {
  if (it.status === ErrorCodes.InvalidInput) return userError(it.errors);

  if (vdiErrorToHttpCode(it.status) < 500)
    return userError(it.message ?? it.status);

  return appError(it.message ?? it.status);
};

export const FormErrors = {
  user: userError,
  isUserError: (it: DatasetFormError): it is DatasetFormUserError =>
    it.type === FormErrorType.UserError,
  app: appError,
  fromVdi,
} as const;

export type DatasetFormContext = {
  readonly metadata: PartialDatasetPostDetails;
  readonly updateMetadata: Consumer<PartialDatasetPostDetails>;

  readonly dataFiles: FileRefMap;
  readonly setDataFiles: Consumer<FileRefMap>;

  readonly varPropsFiles: FileRefMap;
  readonly setVarPropsFiles: Consumer<FileRefMap>;

  readonly dataUrl?: string;
  readonly setDataUrl: Consumer<string>;

  readonly errors?: ReadonlyArray<DatasetFormError>;
};

const formContext = createContext<DatasetFormContext>({
  metadata: emptyObject(),
  updateMetadata: noop,
  dataFiles: emptyObject(),
  setDataFiles: noop,
  varPropsFiles: emptyObject(),
  setVarPropsFiles: noop,
  setDataUrl: noop,
});

export function useFormContext(): DatasetFormContext;
export function useFormContext<R>(fn: Func<DatasetFormContext, R>): R;
export function useFormContext<R>(
  fn?: Func<DatasetFormContext, R>
): R | DatasetFormContext {
  return using(useContext(formContext), (ctx) => (fn ? fn(ctx) : ctx));
}

export const FormContextProvider = formContext.Provider;
