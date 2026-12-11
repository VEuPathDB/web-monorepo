import { ServiceError } from '@veupathdb/vdi-client';

export enum RequestStatus {
  NotStarted,
  Pending,
  Success,
  Error,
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
} as const;

export type ReadActionState<T, E = ServiceError> =
  | { readonly status: RequestStatus.NotStarted | RequestStatus.Pending }
  | {
      readonly status: RequestStatus.Success;
      readonly result: T;
    }
  | {
      readonly status: RequestStatus.Error;
      readonly error: E;
    };

export type WriteActionState<E = ServiceError> =
  | {
      readonly status:
        | RequestStatus.NotStarted
        | RequestStatus.Pending
        | RequestStatus.Success;
    }
  | {
      readonly status: RequestStatus.Error;
      readonly error: E;
    };

export const EmptyState = { status: RequestStatus.NotStarted } as const;
