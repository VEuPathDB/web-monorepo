import Lodash from 'lodash';
import { using } from './ergonomics';
import IllegalStateError from './IllegalStateError';
import { Optional, Producer } from './types';

/**
 * Tests whether the given object contains any property values that are not
 * `undefined` or optionally `null`.
 *
 * @param obj Object to test.
 *
 * @param nullCountsAsValue Whether to treat `null` as a value, or treat it
 * the same as `undefined`.
 *
 * @return `true` if the given object exists and contains at least one property
 * with a value, otherwise `false`.
 */
export const hasValues = <T extends object>(
  obj: Optional<T>,
  nullCountsAsValue: boolean = true
): obj is T =>
  obj != null &&
  Object.values(obj).some(
    (it: any) => it !== undefined && (nullCountsAsValue || it !== null)
  );

type PossiblyEmpty = string | Array<unknown> | object;

/**
 * Returns `true` if the given value is `null`, `undefined`, has a length of
 * `0`, or contains only whitespace characters.
 */
export const isBlank = (value: Optional<string>) =>
  value == null || !/\S/.test(value);

/**
 * Tests whether the given string contains at least one non-whitespace
 * character.
 */
export const isNonBlank = (value: Optional<string>): value is string =>
  typeof value === 'string' && /\S/.test(value);

/**
 * Tests whether the given value is a non-empty value of type `T`.
 *
 * For strings and arrays, "empty" includes values with a length of `0`.
 * For objects, "empty" includes values whose own-property count is `0`.
 */
export const isNonEmpty = <T extends PossiblyEmpty>(
  value: Optional<T>
): value is T => !Lodash.isEmpty(value);

/**
 * Tests whether the given value is a string with a length greater than `0`.
 */
export const isNonEmptyString = (value: Optional<any>): value is string =>
  typeof value === 'string' && value.length > 0;

export const requireValue = <T>(
  value: Optional<T>,
  error: Producer<Error | string> = defaultRequireError
): NonNullable<T> => {
  if (value == null) {
    throw using(error(), (e) => (typeof e === 'string' ? new Error(e) : e));
  }

  return value;
};

const defaultRequireError = (): Error =>
  new IllegalStateError('required value was null or undefined');

const EmailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;

export const resemblesEmail = (value: string) => EmailRegex.test(value);
