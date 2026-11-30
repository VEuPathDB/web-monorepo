import { Func } from '../Utils';
import { partial } from 'lodash';

export const computeIfAbsent = <K, V>(map: Map<K, V>, key: K, fn: Func<K, V>): V => {
  if (map.has(key)) {
    return map.get(key)!;
  }

  const value = fn(key);
  map.set(key, value);
  return value;
};

export type JMap<K, V> = Map<K, V>
  & {
    computeIfAbsent(key: K, fn: Func<K, V>): V;
  }

export const JMap = <K, V>(): JMap<K, V> => {
  const map = new Map<K, V>();

  const fn = {
    computeIfAbsent: partial(computeIfAbsent<K, V>, map),
  };

  return Object.assign(map, fn);
};