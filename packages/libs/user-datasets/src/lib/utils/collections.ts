import { isEmpty, partial } from 'lodash';
import { apply, ifDefined, takeIf, takeUnless } from './ergonomics';
import { Func, Optional, Possible } from './types';
import { isNonEmpty } from './value-tests';

export const computeIfAbsent = <K, V>(
  map: Map<K, V>,
  key: K,
  fn: Func<K, V>
): V => {
  if (map.has(key)) {
    return map.get(key)!;
  }

  const value = fn(key);
  map.set(key, value);
  return value;
};

export type JMap<K, V> = Map<K, V> & {
  computeIfAbsent(key: K, fn: Func<K, V>): V;
};

export const newJMap = <K, V>(): JMap<K, V> => {
  const map = new Map<K, V>();

  const fn = {
    computeIfAbsent: partial(computeIfAbsent<K, V>, map),
  };

  return Object.assign(map, fn);
};

export const nonNullish = function* <T>(
  stream: Iterable<Optional<T>>
): Generator<T> {
  for (const it of stream) if (it !== null && it !== undefined) yield it;
};

export const mapStream = function* <T, R>(
  stream: Iterable<T>,
  fn: Func<T, R>
): Generator<R> {
  for (const it of stream) yield fn(it);
};

export const filterNullish = <T>(
  values: ReadonlyArray<Optional<T>>
): Array<T> => {
  const out: Array<T> = [];

  for (const value of values) {
    if (value !== null && value !== undefined) out.push(value);
  }

  return out;
};

export const replaceElement = <T>(
  array: Optional<ReadonlyArray<T>>,
  index: number,
  value: T
): Array<T> =>
  ifDefined(takeUnless(array, isEmpty) as Possible<ReadonlyArray<T>>, (it) =>
    index >= it.length
      ? [...it, value]
      : apply([...it], (out) => {
          out[index] = value;
        })
  ) ?? [value];
