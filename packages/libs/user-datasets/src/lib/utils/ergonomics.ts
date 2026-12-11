import { Either, left, right } from 'fp-ts/Either';
import { isEmpty } from 'lodash';
import {
  Consumer,
  Func,
  Nullable,
  Optional,
  Possible,
  Predicate,
  Producer,
} from './types';

/**
 * Executes the given function (`fn`) with the given value if and only if the
 * value is not `undefined`.
 *
 * The given function _will_ be called if `value` is `null`.
 */
export function ifDefined<T, R>(
  value: Possible<T>,
  fn: Func<T, R>
): Possible<R>;
export function ifDefined<T, R>(
  value: Possible<T>,
  fn: Func<T, R>,
  fallback: R
): R;
export function ifDefined<T, R>(
  value: Possible<T>,
  fn: Func<T, R>,
  fallback?: R
): R | undefined {
  return value === undefined ? fallback : fn(value);
}

export function tryCatch<R>(action: Producer<R>): Either<R, unknown>;
export function tryCatch<R, E>(
  action: Producer<R>,
  errorMapper: Func<unknown, E>
): Either<R, E>;
export function tryCatch<R, E>(
  action: Producer<R>,
  errorMapper?: Func<any, E>
): Either<R, E | unknown> {
  try {
    return left(action());
  } catch (e: unknown) {
    return right(errorMapper != null ? errorMapper(e) : e);
  }
}

export function ifNotEmpty<T extends ReadonlyArray<any>, R>(
  arr: Optional<T>,
  fn: Func<T, R>
): Possible<R>;
export function ifNotEmpty<T extends object, R>(
  obj: Optional<T>,
  fn: Func<T, R>
): Possible<R>;
export function ifNotEmpty<T extends string, R>(
  value: Optional<T>,
  fn: Func<T, R>
): Possible<R>;
export function ifNotEmpty<R>(thing: any, fn: Func<any, R>): Possible<R> {
  return isEmpty(thing) ? undefined : fn(thing);
}

export const isString = (value: any): value is string =>
  typeof value === 'string';

export const apply = <T>(value: T, fn: Consumer<T>): T => {
  fn(value);
  return value;
};

export const takeIf = <T>(value: T, fn: Predicate<T>): Possible<T> =>
  fn(value) ? value : undefined;

export const takeUnless = <T>(value: T, fn: Predicate<T>): Possible<T> =>
  fn(value) ? undefined : value;

export const using = <T, R>(value: T, fn: Func<T, R>): R => fn(value);

export const isNotNull = <T>(value: Nullable<T>): value is NonNullable<T> =>
  value != null;

export const isPresent = <T>(value: Optional<T>): value is NonNullable<T> =>
  value != null;

export function ifPresent<T, R>(
  value: Optional<T>,
  fn: Func<T, R>
): Possible<R>;
export function ifPresent<T, R>(
  value: Optional<T>,
  fn: Func<T, R>,
  fallback: R
): R;
export function ifPresent<T, R>(
  value: Optional<T>,
  fn: Func<T, R>,
  fallback?: R
): Possible<R> {
  return isPresent(value) ? fn(value) : fallback;
}
