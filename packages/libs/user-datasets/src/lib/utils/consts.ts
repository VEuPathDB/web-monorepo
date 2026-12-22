import { ReadonlyRecord } from './types';

const EMPTY_ARRAY: ReadonlyArray<any> = Object.freeze([]);
const EMPTY_RECORD: ReadonlyRecord<any, any> = Object.freeze({});
const EMPTY_OBJECT = Object.freeze({});

/**
 * Empty array instance.
 *
 * Always returns the same value for referential equality tests.
 */
export const emptyArray = <T>(): ReadonlyArray<T> => EMPTY_ARRAY;

/**
 * Empty record instance.
 *
 * Always returns the same value for referential equality tests.
 */
export const emptyRecord = <K extends keyof any, V>(): ReadonlyRecord<K, V> =>
  EMPTY_RECORD;

export const emptyObject = <T extends object>(): T => EMPTY_OBJECT as T;