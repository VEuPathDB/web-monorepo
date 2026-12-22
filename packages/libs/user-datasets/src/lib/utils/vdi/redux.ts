import { ServiceError } from '@veupathdb/vdi-client';

export enum RequestStatus {
  NotStarted,
  Pending,
  Success,
  Error,
}

type RequestError<E>  = {
  readonly status: RequestStatus.Error;
  readonly error: E;
};


type ReadSuccess<T> = {
  readonly status: RequestStatus.Success;
  readonly result: T;
};

export type ReadActionState<T, E = ServiceError> =
  | { readonly status: RequestStatus.NotStarted | RequestStatus.Pending }
  | ReadSuccess<T>
  | RequestError<E>;


type WriteSuccess = { readonly status: RequestStatus.Success };

export type WriteActionState<E = ServiceError> =
  | { readonly status: RequestStatus.NotStarted | RequestStatus.Pending }
  | WriteSuccess
  | RequestError<E>;


function isSuccess<T, E>(state: ReadActionState<T, E>): state is ReadSuccess<T>;
function isSuccess<E>(state: WriteActionState<E>): state is WriteSuccess;
function isSuccess<T, E>(state: ReadActionState<T, E> | WriteActionState<E>): boolean {
  return state.status === RequestStatus.Success;
}

export const States = {
  NotStarted: { status: RequestStatus.NotStarted } as const,
  Pending: { status: RequestStatus.Pending } as const,
  Success: { status: RequestStatus.Success } as const,
  success: <T>(value: T) =>
    ({
      status: RequestStatus.Success,
      result: value,
    } as const),

  error: <E>(error: E) =>
    ({
      status: RequestStatus.Error,
      error: error,
    } as const),

  isSuccess,
} as const;

export const EmptyState = { status: RequestStatus.NotStarted } as const;
