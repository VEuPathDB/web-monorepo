import { ReadonlyRecord } from './types';

const EMPTY_ARRAY: ReadonlyArray<any> = [];
const EMPTY_OBJECT: ReadonlyRecord<any, any> = {};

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
  EMPTY_OBJECT;
